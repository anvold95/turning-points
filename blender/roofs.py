"""The roofs of Cordoba, 1180, game units (a person is 1.45): two whitewashed houses with a terrace on top (8.4 along Y, 7.4 across, terrace at z = 4.2),
a striped awning, a line of washing, a row of water jars, a book. python3.11 blender/roofs.py NAME -> /tmp/pc/NAME.glb.  Front = -Y."""
import sys, os
_BN = sys.argv[1]; _P = os.path.abspath(__file__); _C = open(os.path.join(os.path.dirname(_P), "river.py")).read().split('if N == "rv_scutum":')[0]
exec(_C.replace("os.path.abspath(__file__)", repr(_P))); N = _BN
import random; random.seed(3)
LIME = M("k_lime", (.86, .80, .68), .9); LIME2 = M("k_lime2", (.74, .66, .52), .92); OCH = M("k_ochre", (.66, .42, .20), .92); TER = M("k_terra", (.56, .24, .11), .85); BLU = M("k_blue", (.05, .22, .42), .6); GRE = M("k_green", (.06, .30, .20), .6); WOD = M("k_wood", (.26, .14, .07), .85); DRK = M("k_dark", (.05, .035, .03), .9); REDC = M("k_redc", (.62, .10, .05), .85); CRM = M("k_cream", (.84, .74, .54), .9); PAP = M("k_page", (.88, .80, .60), .9); LTH = M("k_leather", (.34, .09, .045), .6)
def win(x, y, z, s, w=.36, h=.62):       # an arched window with a shutter, on the side wall x = s * 3.7
    bx(s * 3.70 - .03, s * 3.70 + .03, y - w, y + w, z, z + h, DRK); o = lathe(nm("a"), [(.001, -.03), (w, -.03), (w, .03), (.001, .03)], DRK, (0, 0, 0), 20); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((s * 3.70, y, z + h)) @ Matrix.Rotation(PI / 2, 4, "Y"); bx(s * 3.76 - .03, s * 3.76 + .03, y - w - .05, y + w + .05, z - .10, z, LIME2)
def house(k):
    bx(-3.7, 3.7, -4.2, 4.2, 0, 4.12, LIME if k == 0 else OCH); bx(-3.75, 3.75, -4.25, 4.25, 0, .7, LIME2); bx(-3.7, 3.7, -4.2, 4.2, 4.10, 4.20, TER, .0)
    for i in range(7): bx(-3.68, 3.68, -4.2 + i * 1.2, -4.2 + i * 1.2 + .03, 4.195, 4.205, CRM)
    for s in (-1, 1):
        bx(s * 3.55 - .15, s * 3.55 + .15, -4.2, 4.2, 4.2, 4.78, LIME, .03); [bx(s * 3.55 - .19, s * 3.55 + .19, y - .22, y + .22, 4.78, 5.02, LIME, .04) for y in (-3.8, -1.9, 0, 1.9, 3.8)] if k == 0 else [bx(s * 3.55 - .22, s * 3.55 + .22, -4.2, 4.2, 4.78, 4.86, TER, .02)]
        for y in (-2.7, 0, 2.7): win(0, y, 2.5, s)
        bx(s * 3.70 - .04, s * 3.70 + .04, .95, 1.95, .0, 1.9, BLU if k else GRE)
    for e in (-1, 1): [bx(x - .32, x + .32, e * 4.2 - .03, e * 4.2 + .03, 2.4, 3.2, DRK) for x in (-2, 0, 2)]
    if k == 0: ell(-2.3, 1.6, 4.2, .75, .75, .62, LIME); [turned(2.6, y, 4.2, [(.001, 0), (.16, .0), (.27, .22), (.24, .48), (.12, .62), (.15, .70), (.001, .70)], TER, 14) for y in (2.2, 2.9)]
    else:
        for y in (1.0, 3.2): [pipe([(x, y, 4.2), (x, y, 5.9)], .04, WOD, 6) for x in (-3.3, -1.6)]
        [bx(-3.4, -1.5, 1.0 + i * .36, 1.0 + i * .36 + .12, 5.88, 5.94, WOD) for i in range(7)]; bx(-3.3, -1.7, 1.2, 3.0, 4.2, 4.42, REDC, .06)
if N == "cb_a": house(0)
elif N == "cb_b": house(1)
elif N == "cb_awn":     # hung between two houses, 3.6 x 2.6, sagging; its top is at z = 0
    n = 10; m = 8
    for j in range(m):
        V_ = []
        for i in range(n + 1):
            y = -1.3 + 2.6 * i / n
            for q in (0, 1): x = -1.8 + 3.6 * (j + q) / m; V_.append((x, y, -.42 * (1 - (y / 1.3) ** 2) - .05 * (1 - (x / 1.8) ** 2)))
        poly(V_, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], REDC if j % 2 else CRM, .02)
    for e in (-1, 1): pipe([(-1.95, e * 1.32, .02), (1.95, e * 1.32, .02)], .035, WOD, 6)
elif N == "cb_wash":    # a line across the roof at the height of a head, cloth to one side
    for x in (-3.3, 3.3): pipe([(x, 0, 0), (x, 0, 2.35)], .04, WOD, 6)
    pipe([(-3.3, 0, 2.3), (0, 0, 2.12), (3.3, 0, 2.3)], .012, CRM, 5)
    for x, w, h, m in ((-2.6, .5, 1.1, CRM), (-1.75, .3, .8, BLU), (2.55, .55, 1.2, REDC), (1.7, .3, .9, GRE)):
        V_ = []; [V_.extend([(x - w, .05 * math.sin(i * 1.3), 2.2 - h * i / 5), (x + w, .05 * math.sin(i * 1.3 + 1), 2.2 - h * i / 5)]) for i in range(6)]; poly(V_, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)], m, .015)
elif N == "cb_jars":    # jump over these: 3.4 wide, .7 high
    for i in range(6): x = -1.45 + i * .58; h = random.uniform(.9, 1.05); turned(x, random.uniform(-.06, .06), 0, [(.001, 0), (.14, 0), (.27 * h, .24), (.23 * h, .50), (.12, .62), (.15, .70), (.13, .70), (.001, .60)], TER if i % 3 else OCH, 14)
elif N[:7] == "cb_book":
    LTH = {"2": BLU, "3": GRE}.get(N[7:], LTH)
    bx(-.17, .17, -.13, .13, .0, .012, LTH, .004); bx(-.17, .17, -.13, .13, .070, .082, LTH, .004); bx(-.175, -.160, -.13, .13, 0, .082, LTH, .004); bx(-.16, .158, -.12, .12, .012, .070, PAP); bx(-.05, .05, -.04, .04, .081, .085, GOLD)
elif N == "cb_pyre":    # a heap of books and brushwood
    for i in range(70):
        a = random.random() * 6.28; r = 1.7 * math.sqrt(random.random()); z = max(0, 1.15 * (1 - r / 1.8)) * random.uniform(.55, 1); o = bx(-.19, .19, -.14, .14, -.045, .045, (LTH, PAP, BLU, GRE)[i % 4], .008); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z + .06)) @ Matrix.Rotation(random.random() * 6, 4, "Z") @ Matrix.Rotation(random.uniform(-.7, .7), 4, "X")
    for i in range(16): a = i / 16 * 6.28; pipe([(math.cos(a) * 2.0, math.sin(a) * 2.0, .05), (math.cos(a) * .4, math.sin(a) * .4, 1.2)], .05, WOD, 5)
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
