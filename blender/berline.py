"""The road to Varennes, June 1791, game units (a person is 1.45): the big green travelling coach with yellow wheels, poplars, a farmhouse, a toll boom,
a hay cart, the archway by the bridge. python3.11 blender/berline.py NAME -> /tmp/pc/NAME.glb.  Front = -Y."""
import sys, os
_BN = sys.argv[1]; _P = os.path.abspath(__file__); _C = open(os.path.join(os.path.dirname(_P), "river.py")).read().split('if N == "rv_scutum":')[0]
exec(_C.replace("os.path.abspath(__file__)", repr(_P))); N = _BN
import random; random.seed(7)
GRN = M("b_green", (.035, .16, .095), .35); GRN2 = M("b_green2", (.02, .085, .055), .4); YEL = M("b_yellow", (.86, .60, .08), .5); BLK = M("b_black", (.03, .028, .03), .5); GLD = M("b_gold", (.80, .56, .16), .3, .5); WHI = M("b_white", (.80, .74, .62), .85); LIT = P("plitw", (1, .80, .42), .3); STO = M("b_stone", (.52, .46, .36), .95); STO2 = M("b_stone2", (.40, .355, .29), .95); TIL = M("b_tile", (.36, .12, .06), .9); SLA = M("b_slate", (.13, .15, .19), .8); LEAF = M("b_leaf", (.09, .20, .06), .95); LEAF2 = M("b_leaf2", (.06, .15, .055), .95); HAY = M("b_hay", (.66, .50, .17), .95); SHU = M("b_shut", (.10, .20, .30), .7); BLU = M("b_blue", (.05, .10, .34), .7); REDB = M("b_redb", (.60, .06, .04), .7)
def wheel(r, k, w=.06):
    L = made(lambda: (lathe(nm("w"), [(r - .06, -w / 2), (r, -w / 2), (r, w / 2), (r - .06, w / 2), (r - .06, -w / 2)], YEL, (0, 0, 0), 32), lathe(nm("t"), [(r, -w / 2 - .004), (r + .014, -w / 2 - .004), (r + .014, w / 2 + .004), (r, w / 2 + .004), (r, -w / 2 - .004)], IRN, (0, 0, 0), 32), lathe(nm("h"), [(.001, -.13), (.06, -.13), (.09, -.03), (.09, .03), (.06, .11), (.001, .13)], YEL, (0, 0, 0), 14)))
    bpy.context.view_layer.update()
    for o in L: o.matrix_world = Matrix.Rotation(PI / 2, 4, "Y") @ o.matrix_world
    for i in range(k): a = i / k * math.tau; pipe([(0, math.cos(a) * .07, math.sin(a) * .07), (0, math.cos(a) * (r - .04), math.sin(a) * (r - .04))], .018, YEL, 6)
if N == "bl_wb": wheel(.66, 14)
elif N == "bl_wf": wheel(.44, 10)
elif N == "bl_body":
    # the box: a swelling hull between z .72 and 2.02, panels in green, black roof, windows with light behind them
    S_ = [(-.80, .42, 1.02, 1.98, 6), (-.72, .60, .84, 2.02, 6), (-.30, .72, .74, 2.05, 7), (.30, .72, .74, 2.05, 7), (.72, .60, .84, 2.02, 6), (.80, .42, 1.02, 1.98, 6)]
    loft(S_, GRN, 32); loft([(-.84, .50, 2.00, 2.06, 8), (-.70, .72, 1.99, 2.13, 7), (0, .80, 1.98, 2.17, 7), (.70, .72, 1.99, 2.13, 7), (.84, .50, 2.00, 2.06, 8)], BLK, 32)
    for s in (-1, 1):
        for y0, y1 in ((-.25, .25), (-.60, -.36), (.36, .60)): w = .735 if abs(y0) < .3 else .665; bx(s * w - .012, s * w + .012, y0, y1, 1.44, 1.86, LIT, .01); [bx(s * w - .024, s * w + .024, a, b, z0, z1, GLD, .006) for a, b, z0, z1 in ((y0 - .025, y0, 1.42, 1.88), (y1, y1 + .025, 1.42, 1.88), (y0 - .02, y1 + .02, 1.86, 1.885), (y0 - .02, y1 + .02, 1.415, 1.44))]
        bx(s * .73 - .02, s * .73 + .02, -.30, -.285, .86, 1.95, GLD, .003); bx(s * .73 - .02, s * .73 + .02, .285, .30, .86, 1.95, GLD, .003); ell(s * .755, .19, 1.30, .02, .035, .02, GLD); bx(s * .85 - .14, s * .85 + .14, -.16, .16, .56, .59, BLK, .01); pipe([(s * .72, 0, .80), (s * .84, 0, .60)], .016, IRN, 6)
        pipe([(s * .54, -1.42, .62), (s * .56, -1.0, .86), (s * .55, -.70, 1.02)], .028, BLK, 8); pipe([(s * .54, 1.36, .84), (s * .56, 1.0, .98), (s * .55, .70, 1.02)], .028, BLK, 8); pipe([(s * .36, -1.45, .60), (s * .36, 0, .52), (s * .36, 1.25, .66)], .045, YEL, 8)
        o = bx(s * .70 - .075, s * .70 + .075, -1.13, -.98, 1.62, 1.86, LIT, .01); [bx(s * .70 - .09, s * .70 + .09, -1.145, -.965, z, z + .03, GLD, .006) for z in (1.60, 1.85)]; pipe([(s * .70, -1.05, 1.60), (s * .62, -.98, 1.45), (s * .52, -.86, 1.40)], .014, IRN, 6)
    bx(-.45, .45, .812, .824, 1.10, 1.80, GRN2, .01); ell(0, .825, 1.50, .16, .012, .12, GLD)
    for y, h in ((-1.32, .44), (1.12, .66)): o = lathe(nm("ax"), [(.001, -.80), (.04, -.80), (.04, .80), (.001, .80)], IRN, (0, 0, 0), 10); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((0, y, h)) @ Matrix.Rotation(PI / 2, 4, "Y")
    # the box seat, the footboard, trunks on the roof and behind
    bx(-.50, .50, -1.36, -.96, 1.30, 1.44, BLK, .03); bx(-.52, .52, -1.02, -.94, 1.42, 1.80, LEA, .03); bx(-.46, .46, -1.86, -1.40, .88, .92, PLK2, .01); bx(-.46, .46, -1.90, -1.86, .88, 1.14, PLK2, .01)
    for s in (-1, 1): pipe([(s * .42, -1.40, 1.30), (s * .42, -1.55, .95), (s * .40, -1.45, .62)], .03, BLK, 6)
    for x0, x1, y0, y1, z0, z1, m in ((-.52, .02, -.42, .10, 2.15, 2.46, LEA), (.08, .52, -.30, .22, 2.14, 2.38, PLK), (-.44, .40, .24, .62, 2.12, 2.36, LEA), (-.46, .46, .98, 1.46, .96, 1.40, LEA)): bx(x0, x1, y0, y1, z0, z1, m, .03); [bx(x0 + (x1 - x0) * t - .02, x0 + (x1 - x0) * t + .02, y0 - .008, y1 + .008, z0 - .005, z1 + .008, BLK, .003) for t in (.25, .75)]
    pipe([(0, -1.35, .52), (0, -2.4, .62), (0, -4.0, .78)], .045, YEL, 8)
    for y in (-1.95, -3.7): pipe([(-.62, y, .66), (0, y, .70), (.62, y, .66)], .03, PLK2, 6)
elif N == "nt_poplar":
    limb([((0, 0), .16, .16), ((0, 1.6), .12, .12), ((0, 7.0), .03, .03)], BARK, 8, 0)
    for j in range(8):
        z = 1.7 + j * .82; r = .78 * math.sin(min(1, (j + 1.6) / 5.2) * 1.57) * (1 - max(0, j - 4) * .20); o = ell(random.uniform(-.10, .10), random.uniform(-.10, .10), z, r, r, .86, LEAF if j % 2 else LEAF2)
        for v in o.data.vertices: v.co *= 1 + .13 * math.sin(v.co.x * 9 + j) * math.cos(v.co.z * 8 + v.co.y * 7)
elif N == "nt_house":
    bx(-3.2, 3.2, -2.2, 2.2, 0, 2.6, WHI); [bx(x - .06, x + .06, -2.24, -2.18, 0, 2.6, PLK2) for x in (-3.1, -1.1, 1.1, 3.1)]; bx(-3.25, 3.25, -2.25, -2.18, 2.45, 2.6, PLK2)
    poly([(-3.5, -2.6, 2.5), (3.5, -2.6, 2.5), (3.5, 2.6, 2.5), (-3.5, 2.6, 2.5), (-3.3, 0, 4.7), (3.3, 0, 4.7)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (3, 2, 1, 0)], TIL); bx(1.6, 2.2, -.4, .3, 4.0, 5.4, STO)
    for x, m in ((-2.1, LIT), (2.1, BLK)): bx(x - .42, x + .42, -2.25, -2.19, .95, 1.85, m); [bx(x + s * .66 - .22, x + s * .66 + .22, -2.29, -2.22, .92, 1.88, SHU) for s in (-1, 1)]; bx(x - .02, x + .02, -2.28, -2.24, .95, 1.85, WHI); bx(x - .42, x + .42, -2.28, -2.24, 1.38, 1.42, WHI)
    bx(-.45, .45, -2.26, -2.18, 0, 1.75, SHU); bx(-.6, .6, -2.6, -2.2, 0, .1, STO)
elif N == "nt_boom":      # hinge at the origin, the boom reaches 4.4 to +X; closed
    bx(-.14, .14, -.14, .14, 0, 1.35, PLK2, .02)
    for i in range(8): bx(.1 + i * .54, .1 + (i + 1) * .54, -.05, .05, .98, 1.10, (BLU, WHI, REDB)[i % 3], .01)
    bx(-.9, -.1, -.10, .10, .90, 1.18, IRN, .03); bx(4.35, 4.47, -.06, .06, 0, 1.0, PLK2, .01)
elif N == "nt_lamp":
    bx(-.07, .07, -.07, .07, 0, 2.0, PLK2, .01); pipe([(0, 0, 1.95), (0, -.25, 2.05), (0, -.42, 1.98)], .02, IRN, 6); bx(-.09, .09, -.51, -.33, 1.62, 1.88, LIT, .01); bx(-.11, .11, -.53, -.31, 1.88, 1.92, IRN, .01); bx(-.11, .11, -.53, -.31, 1.59, 1.62, IRN, .01)
elif N == "nt_cart":
    bx(-.85, .85, -1.4, 1.4, .72, .80, PLK, .01); [bx(s * .88 - .03, s * .88 + .03, -1.4, 1.4, .80, 1.2, PLK2, .01) for s in (-1, 1)]; o = ell(0, 0, 1.45, 1.12, 1.6, .85, HAY)
    for v in o.data.vertices: v.co *= 1 + .10 * math.sin(v.co.x * 13 + v.co.y * 11) * math.cos(v.co.z * 12)
    for s in (-1, 1): L = made(lambda: wheel(.62, 10)); bpy.context.view_layer.update(); [setattr(o, "matrix_world", Matrix.Translation((s * 1.02, .1, .62)) @ o.matrix_world) for o in L]; pipe([(s * .5, -1.4, .75), (s * .45, -2.8, .15)], .04, PLK2, 6)
elif N == "nt_arch":      # a tower over the road: opening 4.6 wide, 4 high
    for s in (-1, 1): bx(s * 2.3 if s > 0 else -4.6, 4.6 if s > 0 else -2.3, -1.6, 1.6, 0, 4.4, STO); [bx(s * 3.45 - 1.2, s * 3.45 + 1.2, -1.68, -1.58, z, z + .05, STO2) for z in (.9, 1.8, 2.7, 3.6)]
    n = 14; V_ = []; F = []
    for y in (-1.6, 1.6):
        for i in range(n + 1): a = PI - i / n * PI; V_ += [(math.cos(a) * 2.3, y, 2.2 + math.sin(a) * 1.9), (-4.6 + 9.2 * i / n, y, 5.6)]
    m = 2 * (n + 1)
    for i in range(n): a = 2 * i; F += [(a, a + 2, a + 3, a + 1), (m + a, m + a + 1, m + a + 3, m + a + 2), (a, m + a, m + a + 2, a + 2)]
    poly(V_, F, STO); bx(-4.6, 4.6, -1.6, 1.6, 5.6, 8.6, STO); [bx(-4.7, 4.7, -1.7, 1.7, z, z + .16, STO2) for z in (5.5, 8.5)]
    for i in range(15): a = PI - (i + .5) / 15 * PI; o = bx(-.22, .22, -1.70, -1.58, -.24, .24, STO2 if i % 2 else STO, .01); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((math.cos(a) * 2.52, 0, 2.2 + math.sin(a) * 2.12)) @ Matrix.Rotation(PI / 2 - a, 4, "Y") @ o.matrix_world
    poly([(-5.0, -2.0, 8.6), (5.0, -2.0, 8.6), (5.0, 2.0, 8.6), (-5.0, 2.0, 8.6), (-2.2, 0, 12.2), (2.2, 0, 12.2)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (3, 2, 1, 0)], SLA)
    for x in (-2.4, 2.4): bx(x - .4, x + .4, -1.66, -1.58, 6.4, 7.6, LIT if x < 0 else BLK); bx(x - .03, x + .03, -1.70, -1.64, 6.4, 7.6, WHI)
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
