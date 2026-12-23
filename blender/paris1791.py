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
B = os.environ["B"]; V = int(os.environ.get("V", "0")); OUT = f"m/_raw_p_{B}{V if B == 'house' else ''}.glb"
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
