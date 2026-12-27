"""An office desk, about 1940, units: metres x 1. dk_desk (top at z = 0, 2.6 x 1.5), dk_lamp, dk_stamp (handle up, its foot at the origin), dk_tray (.62 x .82), dk_phone, dk_ink, dk_arm (a sleeve and a hand, the grip at the origin, the arm towards -Y), dk_clock.
python3.11 blender/desk.py NAME -> /tmp/pc/NAME.glb.  You sit at -Y."""
import sys, os
_BN = sys.argv[1]; _P = os.path.abspath(__file__); _C = open(os.path.join(os.path.dirname(_P), "river.py")).read().split('if N == "rv_scutum":')[0]
exec(_C.replace("os.path.abspath(__file__)", repr(_P))); N = _BN
OAK = M("d_oak", (.24, .12, .055), .55); OAK2 = M("d_oak2", (.16, .075, .035), .6); FELT = M("d_felt", (.05, .16, .11), .95); BRS = M("d_brass", (.60, .42, .15), .35); GRN = M("d_green", (.03, .26, .15), .25); BAK = M("d_bakelite", (.025, .022, .022), .3); RUB = M("d_rubber", (.36, .04, .03), .8); INK = M("d_ink", (.30, .02, .03), .9); SLV = M("d_sleeve", (.10, .10, .115), .9); CUF = M("d_cuff", (.82, .80, .74), .85); SKN = M("bm_a", (.72, .46, .32), .7); FAC = M("d_face", (.84, .80, .68), .7); GLO = M("d_glow", (1, .80, .42), .6, e=2.2) if "e=" in _C else M("d_glow", (1, .82, .45), .6)
if N == "dk_desk":
    bx(-1.5, 1.5, -.85, .85, -.07, 0, OAK, .015); bx(-.62, .62, -.72, .30, 0, .008, FELT); [bx(-.64, .64, y - .012, y + .012, 0, .012, BRS) for y in (-.72, .30)]; [bx(x - .012, x + .012, -.73, .31, 0, .012, BRS) for x in (-.63, .63)]
    for i in range(5): bx(-1.5, 1.5, -.85 + i * .34, -.85 + i * .34 + .006, -.001, .001, OAK2)
    for s in (-1, 1): bx(s * 1.1 - .32, s * 1.1 + .32, -.75, .75, -.95, -.07, OAK2)
elif N == "dk_lamp":
    turned(0, 0, 0, [(.001, 0), (.13, 0), (.13, .02), (.05, .04), (.022, .06), (.022, .40), (.001, .41)], BRS, 20); pipe([(0, 0, .40), (0, -.16, .44)], .012, BRS, 8)
    V_ = []; n = 14
    for x in (-.24, .24): V_ += [(x, -.17 + .11 * math.cos(PI * i / n), .38 + .11 * math.sin(PI * i / n)) for i in range(n + 1)]
    poly(V_, [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)], GRN, .012); pipe([(-.2, -.17, .41), (.2, -.17, .41)], .025, GLO, 10)
elif N == "dk_stamp": bx(-.13, .13, -.055, .055, 0, .02, RUB, .004); bx(-.135, .135, -.06, .06, .02, .05, OAK2, .008); turned(0, 0, .05, [(.001, 0), (.030, 0), (.018, .03), (.020, .07), (.036, .105), (.030, .135), (.001, .145)], OAK, 16)
elif N == "dk_tray": bx(-.31, .31, -.41, .41, 0, .018, OAK2); [bx(s * .31 - .012, s * .31 + .012, -.41, .41, 0, .10, OAK) for s in (-1, 1)]; bx(-.31, .31, .40, .422, 0, .10, OAK)
elif N == "dk_phone":
    lo = [(-.12, -.11, 0), (.12, -.11, 0), (.12, .11, 0), (-.12, .11, 0)]; hi = [(-.075, -.03, .12), (.075, -.03, .12), (.075, .07, .12), (-.075, .07, .12)]; poly(lo + hi, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], BAK)
    o = lathe(nm("a"), [(.001, 0), (.055, 0), (.055, .012), (.001, .014)], CUF, (0, 0, 0), 24); bpy.context.view_layer.update(); o.matrix_world = Matrix.Translation((0, -.077, .062)) @ Matrix.Rotation(.98, 4, "X")
    pipe([(-.13, .02, .155), (-.07, .02, .175), (.07, .02, .175), (.13, .02, .155)], .021, BAK, 10); [ell(s * .135, .02, .145, .040, .036, .030, BAK) for s in (-1, 1)]
elif N == "dk_ink": bx(-.15, .15, -.09, .09, 0, .022, BAK, .008); bx(-.13, .13, -.07, .07, .022, .026, INK)
elif N == "dk_arm":
    pipe([(.02, -.10, .06), (.05, -.34, .10), (.12, -.95, .16)], .075, SLV, 16); pipe([(.015, -.075, .055), (.02, -.115, .062)], .070, CUF, 16); ell(.0, -.02, .05, .062, .070, .050, SKN)
    for i in range(3): pipe([(.045, -.01, .078 - i * .030), (.030, .040, .080 - i * .030), (-.030, .046, .080 - i * .030)], .019, SKN, 10)
    pipe([(-.045, -.03, .055), (-.046, .02, .066), (-.020, .040, .066)], .019, SKN, 10)
elif N == "dk_clock":
    o = lathe(nm("a"), [(.001, 0), (.20, 0), (.24, .02), (.24, .06), (.20, .06), (.20, .035), (.001, .035)], OAK2, (0, 0, 0), 32); f = lathe(nm("f"), [(.001, .036), (.20, .036)], FAC, (0, 0, 0), 32); bpy.context.view_layer.update()
    for q in (o, f): q.matrix_world = Matrix.Rotation(PI / 2, 4, "X")
    for k in range(12): a = k / 12 * 6.2832; bx(math.sin(a) * .165 - .006, math.sin(a) * .165 + .006, -.044, -.036, math.cos(a) * .165 - .016, math.cos(a) * .165 + .016, BAK)
    pipe([(0, -.045, 0), (.05, -.045, .08)], .008, BAK, 5)
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
