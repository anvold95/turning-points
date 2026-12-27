"""A road block, Paris 1943, game units: rb_base (two posts, a counterweight, sandbags), rb_pole (6.4 long, its hinge at the origin, along +X), rb_hut (a sentry box), rb_wire (a knife-rest with barbed wire).
python3.11 blender/block.py NAME -> /tmp/pc/NAME.glb. Front = -Y."""
import sys, os
_BN = sys.argv[1]; _P = os.path.abspath(__file__); _C = open(os.path.join(os.path.dirname(_P), "river.py")).read().split('if N == "rv_scutum":')[0]
exec(_C.replace("os.path.abspath(__file__)", repr(_P))); N = _BN
import random; random.seed(5)
WHI = M("r_white", (.80, .78, .72), .7); RED = M("r_red", (.55, .05, .04), .6); BLK = M("r_black", (.04, .04, .045), .6); WD = M("r_wood", (.25, .15, .08), .85); SAN = M("r_sand", (.46, .38, .24), .95); STL = M("r_steel", (.18, .19, .20), .45)
if N == "rb_base":
    for x in (0, 6.3): bx(x - .09, x + .09, -.09, .09, 0, 1.12, WD, .02); bx(x - .26, x + .26, -.22, .22, 0, .08, STL, .02)
    for i in range(3):
        for k in range(4 - i): [ell(X + (k + i * .5) * .5, -.05, .13 + i * .21, .29, .20, .125, SAN) for X in (-2.5, 7.0)]
elif N == "rb_pole":
    for i in range(10): x = i * .64 - .1; pipe([(x, 0, 0), (x + .64, 0, 0)], .065, RED if i % 2 else WHI, 10)
    bx(-.85, -.10, -.05, .05, -.05, .05, STL); bx(-1.05, -.70, -.16, .16, -.20, .20, BLK, .03); bx(3.0, 3.5, -.09, -.06, -.36, -.03, WHI, .01); bx(3.04, 3.46, -.095, -.085, -.30, -.22, RED)
elif N == "rb_hut":
    bx(-.55, .55, -.45, .55, 0, .08, WD)
    for i in range(7): z = .08 + i * .29; m = WHI if i % 2 else BLK; [bx(s * .52 - .03, s * .52 + .03, -.45, .52, z, z + .29, m) for s in (-1, 1)]; bx(-.5, .5, .49, .54, z, z + .29, m)
    poly([(-.66, -.58, 2.10), (.66, -.58, 2.10), (.66, .64, 2.10), (-.66, .64, 2.10), (0, 0, 2.62)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], STL, .04)
elif N == "rb_wire":
    for s in (-1, 1): [pipe([(s * .9, -.42 * q, 0), (s * .9, .42 * q, .95)], .045, WD, 6) for q in (-1, 1)]
    pipe([(-1.05, 0, .47), (1.05, 0, .47)], .045, WD, 6)
    for k in range(6): a = k / 6 * 6.28; pipe([(x / 6 - 1, math.cos(a + x * .5) * .36, .5 + math.sin(a + x * .5) * .36) for x in range(13)], .011, STL, 4)
else: raise SystemExit("unknown " + N)
finish(f"/tmp/pc/{N}.glb", 10)
