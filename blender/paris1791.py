"""Marché des Innocents, Paris 1791, in metres.
  fountain  after the wood engraving 'Marché des Innocens' (Wellcome Collection 30419i, public domain). Proportions read off the engraving with the
            standing women beside it as the scale (1.6 m = 83 px): podium 3.3, pedestal zone 1.4, order 4.1, entablature 0.9, attic 1.45, dome. +-10 %.
  house     plain rendered 5-6 storey houses as in the same engraving: shops below, shutters, steep tiled roof, dormers, chimney walls
  ferron    the uniform arcaded range of the rue de la Ferronnerie (1669), one 9 m unit; bay rhythm by type, not measured
Front -Y (game +Z)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
from lion import lion
LION = None
B = os.environ["B"]; V = int(os.environ.get("V", "0")); OUT = f"m/_raw_p_{B}{V if B in ('house', 'alt') else ''}.glb"
ST = M("stone_light", (.80, .74, .62), .85); ST2 = M("stone", (.68, .62, .52), .9); PL = M("plaster", [(.86, .80, .68), (.82, .74, .62), (.88, .84, .76)][V % 3], .9)
TI = M("tiles", (.56, .33, .24), .85); SL = M("slate", (.36, .40, .46), .7); WO = M("wood", (.33, .22, .14), .8); GL = M("glass", (.2, .24, .27), .2); LE = M("lead", (.40, .47, .52), .5, .2)
SH = M("shutter", [(.42, .50, .50), (.46, .40, .32), (.38, .46, .36)][V % 3], .7); SF = M("shopfront", [(.22, .30, .26), (.40, .16, .12), (.20, .24, .34)][V % 3], .7); DK = M("inside_dark", (.10, .09, .08), .95); IR = M("iron", (.10, .10, .11), .5, .5); RE = M("marble", (.90, .86, .78), .7); WA = M("water_sheet", (.55, .75, .82), .1)
def win(x, z, w, h, y=-.0, sh=True, sill=True):
    bx(x - w / 2 - .09, x + w / 2 + .09, y - .07, y + .02, z - .09, z + h + .12, ST); bx(x - w / 2, x + w / 2, y - .075, y - .06, z, z + h, GL)
    bx(x - .03, x + .03, y - .1, y - .06, z, z + h, RE); [bx(x - w / 2, x + w / 2, y - .1, y - .06, zz - .02, zz + .02, RE) for zz in frange(z + h * .25, z + h * .75, 3)]
    if sill: bx(x - w / 2 - .14, x + w / 2 + .14, y - .17, y, z - .16, z - .08, ST)
    if sh:
        for q in (-1, 1): bx(x + q * (w / 2 + .1 + w * .27) - w * .25, x + q * (w / 2 + .1 + w * .27) + w * .25, y - .12, y - .07, z, z + h, SH)
if B == "house":
    bays, fl = [(2, 5), (3, 6), (4, 5)][V]; bw = 2.5; W = bays * bw + .6; D = 11; hs = [3.5, 3.0, 2.9, 2.7, 2.4, 2.2][:fl]; H = sum(hs)
    bx(-W / 2, W / 2, 0, D, hs[0], H, PL); bx(-W / 2, W / 2, .35, D, 0, hs[0], PL)
    # shop front of painted timber under a stone lintel; house door at the left
    bx(-W / 2, W / 2, -.05, .4, hs[0] - .55, hs[0] - .1, SF); bx(-W / 2, W / 2, -.22, .4, hs[0] - .1, hs[0] + .06, ST)
    for x in [-W / 2 + .2] + [-W / 2 + .3 + (k + 1) * bw for k in range(bays - 1)] + [W / 2 - .2]: bx(x - .2, x + .2, -.03, .4, 0, hs[0] - .5, ST2)
    for k in range(bays):
        x = -W / 2 + .3 + (k + .5) * bw
        if k == 0: bx(x - .6, x + .6, .3, .36, 0, 2.5, WO); bx(x - .6, x + .6, .3, .36, 2.6, hs[0] - .55, GL)
        else:
            bx(x - 1.0, x + 1.0, .22, .3, .8, hs[0] - .6, GL); bx(x - 1.05, x + 1.05, .1, .34, 0, .8, SF)
            for q in frange(x - 1, x + 1, 5): bx(q - .03, q + .03, .17, .24, .8, hs[0] - .6, SF)
            for z in (1.5, 2.2): bx(x - 1, x + 1, .17, .24, z - .025, z + .025, SF)
    z = hs[0]
    for f in range(1, fl):
        for k in range(bays): win(-W / 2 + .3 + (k + .5) * bw, z + .75, 1.05 if f < 4 else .95, hs[f] * [0, .66, .64, .6, .54, .5][f], 0, (k + f + V) % 5 != 0)
        z += hs[f]
        if f in (1, fl - 1): bx(-W / 2, W / 2, -.1, .02, z - .12, z + .04, ST)
    if V == 1:
        for k in range(bays): x = -W / 2 + .3 + (k + .5) * bw; bx(x - .75, x + .75, -.42, 0, hs[0] + .5, hs[0] + .62, ST); [bx(x - .72 + i * .16, x - .70 + i * .16, -.4, -.38, hs[0] + .62, hs[0] + 1.35, IR) for i in range(10)]; bx(x - .74, x + .74, -.42, -.36, hs[0] + 1.35, hs[0] + 1.4, IR)
    bx(-W / 2 - .02, W / 2 + .02, -.35, .1, H - .12, H + .12, ST)
    ro = TI if V != 1 else SL; gable_roof(-W / 2, W / 2, 0, D, H + .1, H + 4.6, ro, "x", .3, ro)
    for x in (-W / 2 + .15, W / 2 - .15): plate([(0, H), (D, H), (D / 2, H + 4.5)], [], .3, PL, (x, 0, 0), math.pi / 2)
    for k in range(bays if bays < 4 else 3):
        x = -W / 2 + W * (k + .5) / (bays if bays < 4 else 3); bx(x - .55, x + .55, .55, 2.4, H + .4, H + 1.9, PL); win(x, H + .7, .7, 1.0, .55, False, False)
        plate([(-.55, H + 1.88), (.55, H + 1.88), (0, H + 2.25)], [], .3, PL, (x, .72, 0))
        for q in (-1, 1): o = box(nm("dr"), .85, 2.2, .08, (x + q * .36, 1.5, H + 2.12), ro); o.rotation_euler = (0, q * .55, 0)
    for x, y in ((-W / 2 + .5, D * .42), (W / 2 - .5, D * .6)):
        bx(x - .35, x + .35, y - 1.1, y + 1.1, H + 1, H + 5.9, PL); bx(x - .42, x + .42, y - 1.17, y + 1.17, H + 5.75, H + 5.95, ST)
        for i in range(4): lathe(nm("pot"), [(.13, 0), (.1, .55), (0, .55)], TI, (x, y - .8 + i * .53, H + 5.95), seg=7)
elif B == "alt":   # three more kinds that stood in the same streets. V0 an old gable to the street, V1 brick and stone (the type of 1605), V2 a stone front of about 1750 with a mezzanine and a long iron balcony
    BR = M("brick_red", (1., .80, .68), .9); D = 11
    def key(x, z, w=.34): plate([(x - w * .32, z - .26), (x + w * .32, z - .26), (x + w * .5, z + .26), (x - w * .5, z + .26)], [], .2, ST, (0, -.08, 0))
    def awin(x, z, w, h, y=0., sh=False, kind="seg"):
        plate(arch_pts(x, z - .1, w + .34, h + .3, kind), [arch_pts(x, z, w, h, kind)], .12, ST, (0, y - .04, 0)); plate(arch_pts(x, z, w, h, kind), [], .03, GL, (0, y - .035, 0))
        bx(x - .03, x + .03, y - .09, y - .05, z, z + h - .03, RE); [bx(x - w / 2, x + w / 2, y - .09, y - .05, z + h * q - .02, z + h * q + .02, RE) for q in (.28, .56, .82)]; bx(x - w / 2 - .2, x + w / 2 + .2, y - .2, y, z - .2, z - .09, ST)
    def rail(x0, x1, y, z, h=.86, bow=0.):
        bx(x0, x1, y - .025, y + .025, z + h, z + h + .05, IR); bx(x0, x1, y - .015, y + .015, z + .08, z + .11, IR); n = max(4, int((x1 - x0) / .2))
        for i in range(n + 1): u = x0 + (x1 - x0) * i / n; bx(u - .012, u + .012, y - .012, y + .012, z, z + h, IR)
        for i in range(int((x1 - x0) / .9) if x1 - x0 > 3 else 0):   # scrolls
            c = x0 + .45 + i * .9
            for r0 in (.2, .11):
                P = [(c + r0 * math.cos(t * math.pi / 4), z + h * .52 + r0 * math.sin(t * math.pi / 4)) for t in range(8)]; plate([(c + (r0 + .025) * math.cos(t * math.pi / 4), z + h * .52 + (r0 + .025) * math.sin(t * math.pi / 4)) for t in range(8)], [P], .02, IR, (0, y, 0))
    if V == 0:
        W = 5.6; hs = [3.3, 2.7, 2.5, 2.4]; H = sum(hs); bx(-W / 2, W / 2, .35, D, 0, hs[0], PL)
        z = hs[0]; o = 0.
        for f in (1, 2, 3):
            o -= [0, .28, .12, 0][f]; bx(-W / 2, W / 2, o, D, z, z + hs[f], PL)
            if f < 3: bx(-W / 2, W / 2, o - .06, o + .3, z - .2, z + .02, WO); [bx(x - .09, x + .09, o + .02, o + .42, z - .42, z - .2, WO) for x in frange(-W / 2 + .12, W / 2 - .12, 6)]
            for k in range(3 if f == 1 else 2): win([(-1.75, 0, 1.75), (-1.25, 1.25), (-1.25, 1.25)][f - 1][k], z + .7, .85, hs[f] * .55, o, f > 1)
            z += hs[f]
        plate([(-W / 2, H), (W / 2, H), (0, H + 4.3)], [], .3, PL, (0, o + .15, 0)); win(0, H + .75, .8, 1.15, o, False); bx(-.32, .32, o - .08, o, H + 2.5, H + 3.1, DK)
        gable_roof(-W / 2, W / 2, o - .35, D, H + .02, H + 4.45, TI, "y", .22, TI)
        for q in (-1, 1): a = math.atan2(4.43, W / 2 + .22); L = math.hypot(W / 2 + .22, 4.43); b = box(nm("bg"), L, .07, .24, (q * (W / 4 + .11), o - .36, H + 2.2), WO); b.rotation_euler = (0, q * a, 0)
        bx(-W / 2, W / 2, -.05, .4, hs[0] - .6, hs[0] - .2, WO); [bx(x - .14, x + .14, -.02, .4, 0, hs[0] - .55, WO) for x in (-W / 2 + .15, -.9, W / 2 - .15)]
        bx(-W / 2 + .3, -1.05, .3, .36, 0, 2.5, WO); bx(-.75, W / 2 - .3, .22, .3, .8, hs[0] - .62, GL); bx(-.76, W / 2 - .29, .1, .34, 0, .8, SF); [bx(q - .03, q + .03, .17, .24, .8, hs[0] - .62, SF) for q in frange(-.7, W / 2 - .32, 6)]
        bx(W / 2 - 1.1, W / 2 - .4, 4, 6, H + 1, H + 5.6, PL); [lathe(nm("pot"), [(.13, 0), (.1, .55), (0, .55)], TI, (W / 2 - .75, 4.4 + i * .55, H + 5.6), seg=7) for i in range(3)]
    elif V == 1:
        W = 8.1; hs = [3.9, 3.5, 3.1, 2.6]; H = sum(hs); bx(-W / 2, W / 2, 0, D, hs[0], H, BR); bx(-W / 2, W / 2, 1.2, D, 0, hs[0], PL); X = (-2.65, 0, 2.65)
        plate([(-W / 2, 0), (W / 2, 0), (W / 2, hs[0]), (-W / 2, hs[0])], [arch_pts(x, 0, 2.0, 3.25, "round") for x in X], .5, ST, (0, .25, 0)); [key(x, 3.4) for x in X]
        bx(X[0] - .7, X[0] + .7, 1.1, 1.2, 0, 2.6, WO); [(bx(x - .95, x + .95, 1.1, 1.18, .8, 3.0, GL), bx(x - .95, x + .95, 1.0, 1.2, 0, .8, SF), [bx(x + q - .03, x + q + .03, 1.03, 1.1, .8, 3.0, SF) for q in (-.6, -.2, .2, .6)]) for x in X[1:]]
        z = hs[0]; bx(-W / 2, W / 2, -.14, .05, z - .12, z + .12, ST)
        for f in (1, 2, 3):
            for x in X: awin(x, z + .62, 1.1, hs[f] * [0, .72, .66, .56][f], 0, False, "seg"); [bx(x - .85, x + .85, -.045, 0, q, q + .3, ST) for q in frange(z + .75, z + hs[f] * .8, 3)]
            z += hs[f]; bx(-W / 2, W / 2, -.12, .02, z - .13, z + .05, ST)
        for q in (-1, 1):
            for i in range(int((H - hs[0]) / .45)): w = .62 if i % 2 else .42; x0 = q * W / 2; bx(min(x0, x0 - q * w), max(x0, x0 - q * w), -.06, 0, hs[0] + .16 + i * .45, hs[0] + .56 + i * .45, ST)
        bx(-W / 2 - .02, W / 2 + .02, -.38, .1, H - .1, H + .2, ST); gable_roof(-W / 2, W / 2, 0, D, H + .15, H + 5.6, SL, "x", .3, LE)
        for q in (-1, 1): plate([(0, H), (D, H), (D / 2, H + 5.4)], [], .3, PL, (q * (W / 2 - .15), 0, 0), math.pi / 2); bx(q * (W / 2 - .5) - .4, q * (W / 2 - .5) + .4, D * .4, D * .62, H + 2, H + 6.9, BR); bx(q * (W / 2 - .5) - .48, q * (W / 2 - .5) + .48, D * .4 - .08, D * .62 + .08, H + 6.7, H + 6.95, ST)
        for x in X: bx(x - .75, x + .75, .15, 2.4, H + .2, H + 2.1, ST); awin(x, H + .55, .9, 1.35, .15, False, "round"); plate([(x - .95, H + 2.1), (x + .95, H + 2.1), (x, H + 2.75)], [], .5, ST, (0, .3, 0)); [setattr(box(nm("dr"), 1.05, 2.3, .08, (x + q * .45, 1.5, H + 2.5), SL), "rotation_euler", (0, q * .6, 0)) for q in (-1, 1)]
    else:
        W = 10.6; hs = [3.4, 2.1, 3.9, 3.1, 2.5]; H = sum(hs); X = [-3.9, -1.3, 1.3, 3.9]; G = hs[0] + hs[1]; bx(-W / 2, W / 2, .8, D, 0, G, PL); bx(-W / 2, W / 2, 0, D, G, H, ST)
        plate([(-W / 2, 0), (W / 2, 0), (W / 2, G), (-W / 2, G)], [arch_pts(x, 0, 1.95, 4.75, "round") for x in X], .5, ST, (0, .25, 0)); [key(x, 4.95, .42) for x in X]
        for i in range(1, 8): [bx(a, b, -.025, .01, i * .62 - .02, i * .62 + .02, ST2) for a, b in ((-W / 2, X[0] - 1.02), (X[0] + 1.02, X[1] - 1.02), (X[1] + 1.02, X[2] - 1.02), (X[2] + 1.02, X[3] - 1.02), (X[3] + 1.02, W / 2))]
        for i, x in enumerate(X):
            bx(x - .97, x + .97, .5, .56, 3.2, 4.8, GL); bx(x - .97, x + .97, .4, .6, 3.0, 3.24, SF); [bx(x + q - .025, x + q + .025, .45, .52, 3.24, 4.7, RE) for q in (-.5, 0, .5)]
            if i == 1: [bx(x + q * .48 - .46, x + q * .48 + .46, .46, .56, 0, 3.0, WO) for q in (-1, 1)]; [bx(x + q * .48 - .3, x + q * .48 + .3, .42, .47, a, a + .95, SF) for q in (-1, 1) for a in (.3, 1.6)]
            else: bx(x - .97, x + .97, .5, .56, .8, 3.0, GL); bx(x - .97, x + .97, .38, .6, 0, .8, SF); [bx(x + q - .03, x + q + .03, .44, .52, .8, 3.0, SF) for q in (-.6, -.2, .2, .6)]
        z = G; bx(-W / 2, W / 2, -.9, .05, z - .02, z + .16, ST); bx(-W / 2, W / 2, -.98, -.84, z + .02, z + .12, ST)
        for x in (-5.0, -2.6, 0, 2.6, 5.0): o = prism(nm("co"), [(0, 0), (.8, 0), (.74, -.2), (.3, -.38), (.16, -.8), (0, -.85)], .26, ST, (x, 0, z), rx=math.pi / 2, rz=-math.pi / 2)
        rail(-W / 2 + .05, W / 2 - .05, -.86, z + .16)
        for f in (2, 3, 4):
            for x in X:
                h = [0, 0, 2.75, 2.0, 1.45][f]; b = [0, 0, .3, .55, .55][f]; awin(x, z + b, 1.2, h, 0, False, "seg"); key(x, z + b + h + .12, .36)
                if f == 3: rail(x - .75, x + .75, -.2, z + b - .08, .6)
            z += hs[f]
            if f < 4: bx(-W / 2, W / 2, -.12, .02, z - .1, z + .08, ST)
        for x in (-W / 2 + .28, W / 2 - .28): bx(x - .28, x + .28, -.08, .0, G + .16, H - .3, ST)
        bx(-W / 2, W / 2, -.5, .1, H - .06, H + .2, ST); bx(-W / 2, W / 2, -.32, .1, H - .3, H - .06, ST); [bx(u - .06, u + .06, -.42, 0, H - .2, H - .06, ST) for u in frange(-W / 2 + .2, W / 2 - .2, 26)]
        o = box(nm("ms"), W, .14, 3.6, (0, .78, H + 1.75), SL); o.rotation_euler = (-.36, 0, 0); gable_roof(-W / 2, W / 2, 1.4, D - 1.4, H + 3.35, H + 5, SL, "x", .1, LE); bx(-W / 2, W / 2, 1.5, D, H, H + 3.35, PL)
        for q in (-1, 1): plate([(0.1, H), (D, H), (D - 1.4, H + 3.4), (D / 2, H + 5), (1.4, H + 3.4)], [], .28, PL, (q * (W / 2 - .14), 0, 0), math.pi / 2); bx(q * (W / 2 - .45) - .42, q * (W / 2 - .45) + .42, D * .36, D * .62, H + 2, H + 6.8, PL); bx(q * (W / 2 - .45) - .5, q * (W / 2 - .45) + .5, D * .36 - .08, D * .62 + .08, H + 6.6, H + 6.85, ST); [lathe(nm("pot"), [(.13, 0), (.1, .55), (0, .55)], TI, (q * (W / 2 - .45), D * .4 + i * .6, H + 6.85), seg=7) for i in range(4)]
        for x in X: bx(x - .72, x + .72, .1, 2.0, H + .2, H + 1.6, ST); plate(arch_pts(x, H + .2, 1.5, 2.35, "round"), [], .5, ST, (0, .3, 0)); awin(x, H + .5, .95, 1.6, .05, False, "round")
elif B == "ferron":
    W = 9.0; D = 10; H = 14.2; plate([(-W / 2, 0), (W / 2, 0), (W / 2, 5.4), (-W / 2, 5.4)], [arch_pts(x, 0 if i == 0 else 0, 2.1, 4.4, "round") for i, x in enumerate((-3, 0, 3))], .7, ST, (0, .35, 0))
    bx(-W / 2, W / 2, 2.2, D, 0, 5.4, PL); bx(-W / 2, W / 2, .7, 2.2, 5.0, 5.4, PL)
    for x in (-3, 0, 3): bx(x - .9, x + .9, 2.12, 2.2, .7, 3.2, GL); bx(x - .95, x + .95, 2.0, 2.18, 0, .7, SF); bx(x - .16, x + .16, -.16, .02, 4.15, 4.85, ST)
    bx(-W / 2, W / 2, -.15, .1, 5.3, 5.6, ST); bx(-W / 2, W / 2, 0, D, 5.6, H, PL)
    for x in (-4.5, -1.5, 1.5, 4.5): bx(max(x - .28, -W / 2), min(x + .28, W / 2), -.1, .02, 5.6, H - .3, ST)
    for z, h in ((6.4, 2.2), (9.6, 2.0), (12.3, 1.2)):
        for x in (-3, 0, 3): win(x, z, 1.15, h, 0, False)
    bx(-W / 2, W / 2, -.4, .1, H - .3, H + .1, ST); quad = None
    o = box(nm("ms"), W, .14, 3.4, (0, .75, H + 1.6), SL); o.rotation_euler = (-.42, 0, 0); gable_roof(-W / 2, W / 2, 1.5, D - 1.5, H + 3.1, H + 5, SL, "x", .1, LE); bx(-W / 2, W / 2, 1.5, D, H, H + 3.1, PL)
    for x in (-3, 0, 3): bx(x - .65, x + .65, .2, 1.8, H + .3, H + 2.2, ST); win(x, H + .7, .8, 1.2, .2, False, False); o = pyramid(x, .9, H + 2.2, .8, .9, .45, SL)
elif B == "fountain":
    for k in range(4): r = 7.4 - k * .42; bx(-r, r, -r, r, k * .28, (k + 1) * .28, ST2)
    z = 1.12; bx(-4.7, 4.7, -4.7, 4.7, z, z + 3.3, ST2)
    for i in range(1, 5): bx(-4.72, 4.72, -4.72, 4.72, z + i * .66 - .012, z + i * .66 + .012, DK)
    bx(-4.85, 4.85, -4.85, 4.85, z + 3.12, z + 3.34, ST); zt = z + 3.34
    bx(-3.45, 3.45, -3.45, 3.45, zt, zt + .85, ST); z1 = zt + .85
    P = 2.65; bx(-P - .22, P + .22, -P - .22, P + .22, z1, z1 + .2, ST); bx(-P - .08, P + .08, -P - .08, P + .08, z1 + .2, z1 + 1.25, ST); bx(-P - .2, P + .2, -P - .2, P + .2, z1 + 1.25, z1 + 1.42, ST); z2 = z1 + 1.42; OH = 4.1
    for a in range(4):
        rz = a * math.pi / 2; c, s = math.cos(rz), math.sin(rz); org = (s * (P - .3), -c * (P - .3), 0)
        def L(u0, u1, d0, d1, a0, a1, m):   # local box: u along the face, d outward from the wall plane
            um, dm = (u0 + u1) / 2, (d0 + d1) / 2 + P; box(nm("f"), u1 - u0, d1 - d0, a1 - a0, (c * um + s * dm, s * um - c * dm, (a0 + a1) / 2), m, rz=rz)
        e = P if a % 2 == 0 else P - .6
        wall(-e, e, z2, z2 + OH + .3, .6, ST, [(0, z2, 1.7, 3.55, "round")], org, rz, None, ST, .2)
        L(-1.15, -.85, 0, .1, z2 + 2.6, z2 + 2.78, ST); L(.85, 1.15, 0, .1, z2 + 2.6, z2 + 2.78, ST)
        for u in (-2.42, -1.42, 1.42, 2.42):      # fluted composite pilasters in pairs, a nymph between each pair
            L(u - .2, u + .2, 0, .16, z2, z2 + .22, ST); L(u - .16, u + .16, 0, .13, z2 + .22, z2 + OH - .5, ST)
            for q in (-.09, 0, .09): L(u + q - .018, u + q + .018, .12, .145, z2 + .4, z2 + OH - .6, ST2)
            L(u - .19, u + .19, 0, .19, z2 + OH - .5, z2 + OH - .15, RE); L(u - .25, u + .25, 0, .24, z2 + OH - .15, z2 + OH, ST)
        for u in (-1.92, 1.92):
            q = 1 if u > 0 else -1; L(u - .27, u + .27, 0, .03, z2 + .4, z2 + 3.3, RE)
            for (du, zz, r0, hh) in ((.0, .5, .17, 1.15), (.04 * q, 1.55, .14, .75), (.02 * q, 2.42, .09, .22)):
                dm = P + .06; o = lathe(nm("ny"), [(r0 * .9, 0), (r0 * 1.05, hh * .3), (r0 * .75, hh * .8), (0, hh)], RE, (c * (u + du) + s * dm, s * (u + du) - c * dm, z2 + zz), seg=8)
            dm = P + .14; o = box(nm("arm"), .07, .07, .75, (c * (u + .13 * q) + s * dm, s * (u + .13 * q) - c * dm, z2 + 2.3), RE, rz=rz); o.rotation_euler = (0, .35 * q, rz)
            dm = P + .13; lathe(nm("urn"), [(.05, 0), (.12, .15), (.06, .3), (.09, .36), (0, .36)], RE, (c * (u + .2 * q) + s * dm, s * (u + .2 * q) - c * dm, z2 + 2.6), seg=8)
        ze = z2 + OH; f2 = P if a % 2 == 0 else P + .0
        L(-P - .1, P + .1, -.1, .16, ze, ze + .3, ST); L(-P - .05, P + .05, -.1, .1, ze + .3, ze + .62, RE)
        for k in range(9): L(-2.4 + k * .6 - .16, -2.4 + k * .6 + .16, .1, .15, ze + .36, ze + .56, ST)
        L(-P - .4, P + .4, -.3, .42, ze + .62, ze + .8, ST); L(-P - .5, P + .5, -.3, .52, ze + .8, ze + .92, ST)
        za = ze + .92; L(-P + .05, P - .05, -.4, 0, za, za + 1.4, ST); L(-1.7, 1.7, 0, .05, za + .2, za + 1.2, RE)
        for k in range(5):
            u = -1.3 + k * .65; dm = P + .07; lathe(nm("rl"), [(.16, 0), (.18, .3), (.1, .6), (.09, .78), (0, .8)], RE, (c * u + s * dm, s * u - c * dm, za + .3), seg=7)
        for u in (-2.2, 2.2): L(u - .22, u + .22, 0, .09, za, za + 1.4, ST)
        L(-P - .28, P + .28, -.3, .3, za + 1.4, za + 1.56, ST)
        zp = za + 1.56; plate([(-1.75, zp), (1.75, zp), (0, zp + .85)], [], .5, ST, (s * (P - .02), -c * (P - .02), 0), rz)
        # fluted basin on lion feet, on its own plinth, and the falling water
        L(-2.2, 2.2, 2.05, 3.7, 1.12, 2.0, ST2)
        for u in (-1.1, 1.1): L(u - .18, u + .18, 2.6, 3.2, 2.0, 2.3, ST)
        bm = bmesh.new(); R = []; prof = [(.55, 2.3), (.85, 2.42), (1.02, 2.8), (1.02, 3.15), (1.12, 3.2), (1.12, 3.3), (.95, 3.3), (.93, 3.2)]
        for (k, zz) in prof:
            ring = []
            for i in range(40):
                t = i / 40 * math.tau; fl = 1 + (.025 if (i % 2 and zz < 3.18) else 0); u, d = 1.95 * k * fl * math.copysign(abs(math.cos(t)) ** .8, math.cos(t)), P + 2.9 + .72 * k * fl * math.sin(t); ring.append(bm.verts.new((c * u + s * d, s * u - c * d, zz)))
            R.append(ring)
        for r0, r1 in zip(R, R[1:]):
            for i in range(40): j = (i + 1) % 40; bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
        bm.faces.new(R[0][::-1]); mesh_from_bm(nm("tub"), bm, ST); L(-1.7, 1.7, 2.35, 3.45, 3.12, 3.2, WA)
        L(-.55, .55, .82, .86, zt, z2, WA); L(-.6, .6, 2.1, 2.14, 3.2, zt + .02, WA); L(-.7, .7, .5, 2.12, zt, zt + .04, WA)
        # a lead lion at each corner, lying outward, spouting
        ca, sa = math.cos(rz + math.pi / 4), math.sin(rz + math.pi / 4)
        li = LION.copy() if LION else lion("lion", LE); LION = LION or li
        if li.name not in bpy.context.collection.objects: bpy.context.collection.objects.link(li)
        li.data = li.data.copy() if li is not LION else li.data; li.scale = (.9, .9, .9); li.rotation_euler = (0, 0, rz + math.pi / 4 + math.pi); li.location = (sa * 5.05, -ca * 5.05, zt + .02)
        bm = bmesh.new(); R = []                                                                    # the jet from its mouth falls in an arc
        for k in range(12):
            t = k / 11; y, zc, r = 6.25 + 1.0 * t, zt + 1.0 - 3.35 * t * t, .045 + .05 * t; R.append([bm.verts.new((sa * (y + r * .6 * math.sin(q)) + ca * r * math.cos(q), -ca * (y + r * .6 * math.sin(q)) + sa * r * math.cos(q), zc)) for q in [i * math.tau / 7 for i in range(7)]])
        for r0, r1 in zip(R, R[1:]):
            for i in range(7): bm.faces.new((r0[i], r0[(i + 1) % 7], r1[(i + 1) % 7], r1[i]))
        mesh_from_bm(nm("jt"), bm, WA)
    zd = z2 + OH + .92 + 1.56; bx(-2.3, 2.3, -2.3, 2.3, zd - .2, zd + .12, ST); lathe(nm("dr"), [(2.15, 0), (2.15, .35), (2.25, .42), (0, .42)], ST, (0, 0, zd + .1), seg=36)
    n = 9
    for k in range(n):       # dome in overlapping scales
        a0, a1 = k / n * math.pi / 2, (k + 1) / n * math.pi / 2; r0, r1 = 2.15 * math.cos(a0), 2.15 * math.cos(a1); lathe(nm("dm"), [(r0 + .05, 1.95 * math.sin(a0)), (r1 + .0, 1.95 * math.sin(a1)), (max(r1 - .05, 0), 1.95 * math.sin(a1))], LE, (0, 0, zd + .5), seg=28)
    bx(-1.9, 1.9, -1.9, 1.9, z2 - .02, z2 + .02, ST2); bx(-2.2, 2.2, -2.2, 2.2, z2 + OH + .1, z2 + OH + .3, ST2)
    lathe(nm("vs"), [(.3, 0), (.2, .3), (.14, .9), (.7, 1.25), (.75, 1.35), (0, 1.3)], RE, (0, 0, z2), seg=20); lathe(nm("jet"), [(.06, 0), (.09, .5), (.03, 1.0), (0, 1.05)], WA, (0, 0, z2 + 1.3), seg=8)
finish(OUT, int(os.environ.get("SAMP", "24")))
