"""Koenigsberg Cathedral in 1784. Sourced: length 88.5 m, nave 32.14 m to the ridge, south tower 50.75 m (structurae.net, pre-war measures).
NOT from a measured drawing: widths, bay spacing, window sizes, the arrangement of the blind niches (general form of the building only).
Runs along +X (east), west front at x=0, axis y=0, south = -Y."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
BR = M("brick_red", (0.36, 0.10, 0.055), .9); B2 = M("brick_dark", (0.21, 0.07, 0.05), .9); LI = M("plaster", (0.74, 0.67, 0.54), .9); RF = M("tiles", (0.40, 0.14, 0.08), .8); GL = M("inside_dark", (0.05, 0.06, 0.08), .4); CU = M("copper", (0.16, 0.30, 0.24), .6); WD = M("wood", (0.2, 0.12, 0.07), .8)
Q = math.pi / 2; WW = 30.0; H1 = 25.0
# west block: a broad cliff of brick, tier upon tier of lime-washed pointed niches
nich = []
for z, h, n, w in ((9.6, 4.6, 9, 1.7), (15.4, 4.0, 9, 1.7), (20.4, 3.6, 9, 1.7)):
    for u in frange(-12.8, 12.8, n): nich.append((u, z, w, h, "pointed"))
side = [(-10.2, 1.8, 2.0, 5.6, "pointed"), (-6.4, 1.8, 2.0, 5.6, "pointed"), (6.4, 1.8, 2.0, 5.6, "pointed"), (10.2, 1.8, 2.0, 5.6, "pointed")]
wall(-WW / 2, WW / 2, 0, H1, 1.0, BR, nich + side + [(0, 0, 4.4, 7.8, "pointed")], (.5, 0, 0), -Q, None, B2, .3)
bx(.75, 1.1, -14.6, 14.6, 9.2, 24.6, LI); bx(.75, 1.1, -12, -5, 1.6, 7.6, GL); bx(.75, 1.1, 5, 12, 1.6, 7.6, GL); bx(1.6, 1.9, -2.2, 2.2, 0, 7.6, WD)
for r in range(4): plate(arch_pts(0, 0, 5.0 + r * .7, 8.2 + r * .45, "pointed") + arch_pts(0, 0, 4.4 + r * .7, 7.8 + r * .45, "pointed")[::-1], [], .3, B2 if r % 2 else BR, (-.05 - r * .12, 0, 0), -Q)
for z in (8.8, 14.9, 19.9, 24.7): bx(-.12, 9.6, -WW / 2 - .12, WW / 2 + .12, z, z + .32, B2)
bx(1.4, 9.5, -WW / 2, -WW / 2 + 1, 0, H1, BR); bx(1.4, 9.5, WW / 2 - 1, WW / 2, 0, H1, BR); bx(8.5, 9.48, -WW / 2 + .04, WW / 2 - .04, 0, H1, BR); bx(0, 9.5, -WW / 2, WW / 2, H1, H1 + .3, B2)
for y in (-14.4, -4.8, 4.8, 14.4): buttress(0, y, 0, 24, 1.5, 1.6, BR, -Q)
# south tower, with its many-sided spire
TY = -9.8
for (x, y), rz in (((4.75, TY - 4.6), 0), ((4.75, TY + 4.6), math.pi), ((.6, TY), -Q), ((8.9, TY), Q)):
    e = .03 if abs(rz) == Q else 0; wall(-4.75 + e, 4.75 - e, H1, 33.2, .9, BR, [(-2, 26.6, 1.5, 4.8, "pointed"), (2, 26.6, 1.5, 4.8, "pointed")], (x, y, 0), rz, GL, B2, .3); corbels(-4.7, 4.7, 33.2, B2, (x, y, 0), rz, .45)
bx(0, 9.5, TY - 5, TY + 5, 33.3, 33.6, B2); pyramid(4.75, TY, 33.6, 5.3, 5.3, 16.6, CU, 12); lathe(nm("k"), [(.1, 0), (.3, .3), (.1, .6), (.04, .9), (0, 1.0)], CU, (4.75, TY, 49.9), 10)
# north side: the lost twin tower is closed with a gabled roof
gable_roof(-.2, 9.7, 4.6, 15.2, 25.3, 33.0, RF, "x", .3); [prism(nm("g"), [(-5.3, 0), (5.3, 0), (0, 7.4)], .8, BR, (x, 9.9, 25.3), rz=Q) for x in (.4, 9.1)]
bx(1, 9, -5, 4.7, 25.3, 28.2, BR); gable_roof(-.1, 9.6, -5, 4.7, 28.2, 31.5, RF, "x", .2)
# nave: three aisles under one enormous roof
N0, N1, HY, EV = 9.5, 52.0, 12.8, 14.5
wx = frange(N0 + 4, N1 - 4, 6)
for s, rz in ((-1, 0.0), (1, math.pi)):
    f = 1 if s < 0 else -1; c = (N0 + N1) / 2; o = (c, s * HY, 0)
    wall(-(N1 - N0) / 2, (N1 - N0) / 2, 0, EV, 1.1, BR, [((x - c) * f, 3.2, 3.0, 9.2, "pointed") for x in wx], o, rz, GL, B2, .35); corbels(-(N1 - N0) / 2, (N1 - N0) / 2, EV, B2, o, rz, .55)
    for x in wx:
        for q in (-.5, .5): bx(x + q - .07, x + q + .07, s * HY - .1, s * HY + .1, 3.2, 10.6, LI)
    for x in [N0 + .8] + [(a + b) / 2 for a, b in zip(wx, wx[1:])] + [N1 - .7]: buttress(x, s * (HY + .5), 0, 13.2, 1.1, 1.5, BR, rz)
gable_roof(N0 - .2, N1 + .3, -HY, HY, EV, 32.14, RF, "x", .8, B2)
# stepped east gable of the nave above the choir
for k in range(8): hw = HY * (1 - k / 8) + .4; bx(N1 - .5, N1 + .5, -hw, hw, EV + k * 2.2, EV + (k + 1) * 2.2 + .5, BR); [bx(N1 - .6, N1 + .6, s * hw - .5 if s > 0 else -hw - .1, hw + .1 if s > 0 else -hw + .5, EV + (k + 1) * 2.2 + .5, EV + (k + 1) * 2.2 + 1.0, B2) for s in (-1, 1)]
for k in range(6):
    for y in frange(-HY * (1 - (k + 1) / 8) + 1.2, HY * (1 - (k + 1) / 8) - 1.2, max(2, 7 - k)): plate(arch_pts(y, EV + k * 2.2 + 3.0 if k else EV + 3.4, 1.0, 1.7, "pointed"), [], .06, LI, (N1 + .53, 0, 0), Q)
# choir: narrow, tall, closed by three sides
C1, CY, CE = 82.0, 6.6, 15.5
cw = frange(N1 + 4.5, C1 - 3, 5)
for s, rz in ((-1, 0.0), (1, math.pi)):
    f = 1 if s < 0 else -1; c = (N1 + C1) / 2; o = (c, s * CY, 0)
    wall(-(C1 - N1) / 2, (C1 - N1) / 2, 0, CE, 1.0, BR, [((x - c) * f, 3.6, 2.6, 9.8, "pointed") for x in cw], o, rz, GL, B2, .3); corbels(-(C1 - N1) / 2, (C1 - N1) / 2, CE, B2, o, rz, .5)
    for x in [(a + b) / 2 for a, b in zip(cw, cw[1:])] + [C1 - .3]: buttress(x, s * (CY + .45), 0, 14, 1.0, 1.5, BR, rz)
    for x in cw: bx(x - .07, x + .07, s * CY - .1, s * CY + .1, 3.6, 11.4, LI)
P = [(C1, -CY), (88.0, -2.8), (88.0, 2.8), (C1, CY)]
for a, b in zip(P, P[1:]):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); rz = math.atan2(b[1] - a[1], b[0] - a[0]); o = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)
    wall(-L / 2 - .2, L / 2 + .2, 0, CE, .98, BR, [(0, 3.6, 2.4, 9.8, "pointed")], o, rz, GL, B2, .3); corbels(-L / 2, L / 2, CE, B2, o, rz, .5)
for p, an in ((P[1], -.45), (P[2], .45)): buttress(p[0] + .3, p[1], 0, 14, 1.0, 1.5, BR, Q + an)
gable_roof(N1 + .4, C1, -CY, CY, CE + .2, 26.5, RF, "x", .8, B2)
bm = bmesh.new(); ap = bm.verts.new((C1, 0, 26.5)); rim = [bm.verts.new((x + (.7 if x > C1 else 0), y * 1.12, CE + .2)) for x, y in P]
for i in range(3): bm.faces.new((rim[i], rim[i + 1], ap))
mesh_from_bm("apse", bm, RF)
lathe(nm("dr"), [(1.2, 0), (1.2, 2.6), (1.5, 2.8), (.1, 9), (0, 9)], CU, (N1 - 8, 0, 31.4), 8)   # ridge turret
finish("m/_raw_kdom.glb", samples=8)
