"""Saint-Germain-des-Pres, from Albert Lenoir's measured plates (Statistique monumentale de Paris): longitudinal section and
side elevation [D] (11.0 px = 1 m on the side elevation, 9.54 on the section; the two agree within 2 %).
The state is 1943: the two choir towers are the stumps left after 1822, the west porch is that of 1607.
Widths across the church (y) are NOT from a drawing I could open: nave 10.4, aisles to 21.5.
Runs along +X (east); west front at x=0, axis y=0, south side is -Y (game +Z)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
ST = M("limestone", (0.72, 0.60, 0.40), .9); TR = M("stone_light", (0.80, 0.70, 0.52), .85); SL = M("slate", (0.20, 0.23, 0.28), .6); GL = M("inside_dark", (0.05, 0.06, 0.08), .4); LD = M("lead", (0.25, 0.27, 0.29), .5); WD = M("wood", (0.22, 0.13, 0.08), .8)
Q = math.pi / 2
# ---- west tower [D]: 12.2 m over the buttresses, 8.7 m above; belfry 35.5-42.4, spire to 60
tw = 8.7; cx = 6.3; h1 = 35.5
faces = [(0, (cx, -tw / 2 + .7), 0.0), (1, (cx, tw / 2 - .7), math.pi), (2, (cx - tw / 2 + .7, 0), -Q), (3, (cx + tw / 2 - .7, 0), Q)]
for k, (x, y), rz in faces:
    e_ = 0 if k < 2 else .04; c, s = math.cos(rz), math.sin(rz); wins = [(0, 18.9, 2.4, 5.8, "round"), (-1.35, 28, 1.6, 4.1, "round"), (1.35, 28, 1.6, 4.1, "round")]
    if k == 3: wins = wins[1:]
    org = (x + 0 * s, y, 0); wall(-tw / 2 + e_, tw / 2 - e_, 0, h1, 1.4, ST, wins, org, rz, GL, TR)
    for z in (17.6, 26.6, h1 - .15): box(nm("sc"), tw + .3, 1.7, .3, (x, y, z), TR, rz=rz)
    # belfry: a pair of round arches on clustered shafts
    wall(-tw / 2 + .1 + e_, tw / 2 - .1 - e_, h1, 42.0, 1.2, ST, [(-1.75, 36, 1.85, 4.95, "round"), (1.75, 36, 1.85, 4.95, "round")], org, rz, GL, TR, .5)
    for u in (-3.75, -3.2, -2.85, -.55, 0, .55, 2.85, 3.2, 3.75): shaft(x + c * u + s * .72, y + s * u - c * .72, 36, 3.75, .15, TR)
    for u in (-1.75, 1.75):
        for q in range(6): o = box(nm("lv"), 1.7, .5, .06, (x + c * u - s * .2, y + s * u + c * .2, 36.4 + q * .62), LD); o.rotation_euler = (.6, 0, rz)
    corbels(-tw / 2, tw / 2, 42.0, TR, org, rz, .7, .62)
for sx in (-1, 1):                       # corner buttresses, broad to 15.7 m, then to the belfry
    for sy in (-1, 1):
        X, Y = cx + sx * tw / 2, sy * tw / 2
        for rz, dx, dy in ((0 if sy < 0 else math.pi, -sx * .75, 0), (-Q if sx < 0 else Q, 0, -sy * .75)):
            buttress(X + dx, Y + dy, 0, 34.8, 1.5, 1.75, ST, rz)
bx(cx - tw / 2, cx + tw / 2, -tw / 2, tw / 2, 42.2, 42.5, TR)
pyramid(cx, 0, 42.4, 4.75, 4.75, 5.4, SL)        # the skirt that turns the square into an octagon
pyramid(cx, 0, 42.4, 4.35, 4.35, 17.6, SL, 8, math.pi / 8)
lathe(nm("fi"), [(.12, 0), (.28, .3), (.12, .6), (.05, 1.0), (.05, 2.6), (0, 2.7)], LD, (cx, 0, 59.4), 8); bx(cx - .05, cx + .05, -.5, .5, 61.2, 61.32, LD)
for i in range(8):
    a = i * math.tau / 8 + math.pi / 8; p = Vector((cx + 4.35 * math.cos(a), 4.35 * math.sin(a), 42.4)); q = Vector((cx, 0, 60)); d = q - p; o = box(nm("rr"), .12, .12, d.length, (p + q) / 2, LD); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
# ---- the west porch of 1607, on the street
wall(-3.6, 3.6, 0, 7.4, .9, TR, [(0, 0, 2.6, 5.2, "round")], (-1.1, 0, 0), -Q, None, ST)
for s in (-1, 1): bx(-1.6, 2, s * 3.6 - .3, s * 3.6 + .3, 0, 7.4, TR)
for u in (-3.1, -1.9, 1.9, 3.1): bx(-1.75, -1.5, u - .3, u + .3, 0, 6.2, TR); bx(-1.85, -1.5, u - .38, u + .38, 6.2, 6.5, TR)
bx(-1.95, 2, -3.95, 3.95, 6.5, 6.8, TR); bx(-2.05, 2, -4.05, 4.05, 7.2, 7.45, TR); prism(nm("pd"), [(-4.05, 0), (4.05, 0), (0, 1.7)], 3.8, TR, (0, 0, 7.45), rz=Q)
gable_roof(-2.1, 2.2, -4.05, 4.05, 7.5, 9.3, SL, "x", .15); bx(.8, 1.0, -1.2, 1.2, 0, 4.9, WD)
# ---- nave [D]: x 12.4 .. 46.7; eave 17.6, ridge 21.6; aisle eave 8.8, aisle roof meets the wall at 11.9
x0, x1, x2 = 12.0, 46.7, 58.1; n2 = 5.2; a2 = 10.75
pit = 6.7; wx = [17.4 + pit * i for i in range(5)]
for s, rz in ((-1, 0.0), (1, math.pi)):
    f = 1 if s < 0 else -1; U = lambda x: (x - (x0 + x1) / 2) * f; o = ((x0 + x1) / 2, s * n2, 0)
    wall(-(x1 - x0) / 2, (x1 - x0) / 2, 9, 17.6, 1.0, ST, [(U(x), 10.9, 2.1, 4.45, "round") for x in wx], o, rz, GL, TR)
    corbels(-(x1 - x0) / 2, (x1 - x0) / 2, 17.6, TR, o, rz, .5)
    box(nm("st"), x1 - x0, .16, .2, (o[0], s * (n2 + .53), 14.0), TR)
    o2 = ((x0 + x1) / 2, s * a2, 0); wall(-(x1 - x0) / 2, (x1 - x0) / 2, 0, 8.8, 1.0, ST, [(U(x), 3.6, 1.7, 3.5, "round") for x in wx] if s > 0 else [], o2, rz, GL, TR)
    corbels(-(x1 - x0) / 2, (x1 - x0) / 2, 8.8, TR, o2, rz, .5)
    shed(x0, x1, s * (a2 + .75), 8.95, s * n2, 11.9, SL)
    for x in [wx[0] - pit / 2 + pit * i for i in range(6)]:
        buttress(x, s * (a2 + .4), 0, 7.6, .95, 1.1, ST, rz); buttress(x, s * (n2 + .4), 10.4, 4.6, .8, .75, ST, rz)
bx(x0 + .03, x0 + .8, -a2 - .45, a2 + .45, 0, 8.78, ST); bx(x0 + .03, x0 + .8, -n2 - .45, n2 + .45, 8, 17.58, ST)
gable_roof(11, 79.3, -n2, n2, 17.75, 21.6, SL, "x", .7, LD)
# ---- transept [D]: 11.4 m wide, two round windows, pyramid roof line
t2 = 14.0
for s, rz in ((-1, 0.0), (1, math.pi)):
    o = ((x1 + x2) / 2, s * t2, 0); wall(-5.7, 5.7, 0, 17.6, 1.1, ST, [(-2.15, 11.2, 2.1, 4.5, "round"), (2.15, 11.2, 2.1, 4.5, "round")], o, rz, GL, TR); corbels(-5.7, 5.7, 17.6, TR, o, rz, .55)
    for u in (-5.1, 5.1): buttress(o[0] + u, s * (t2 + .45), 0, 15.6, 1.25, 1.3, ST, rz)
    for X, r in ((x1 + .5, -Q), (x2 - .5, Q)): bx(X - .5, X + .5, min(s * n2, s * t2), max(s * n2, s * t2), 0, 17.6, ST)
    ya, yb = (-t2 - .7, 0) if s < 0 else (0, t2 + .7); pyramid((x1 + x2) / 2, s * (t2 * .5 + .2), 17.7, 6.3, t2 * .5 + .9, 4.3, SL)
# ---- choir [D]: to x = 70 straight, then the round apse; chapels to 82; pointed windows in pairs, flying buttresses
c0, c1 = x2, 79.2; R = n2
for s, rz in ((-1, 0.0), (1, math.pi)):
    f = 1 if s < 0 else -1; o = ((c0 + c1) / 2, s * n2, 0); wn = []
    for x in (66.6, 71.6, 76.5):
        for q in (-.95, .95): wn.append(((x + q - o[0]) * f, 11.6, 1.45, 4.6, "pointed"))
    wall(-(c1 - c0) / 2 - .4, (c1 - c0) / 2 + .4, 8, 17.6, 1.0, ST, wn, o, rz, GL, TR, .2); corbels(-(c1 - c0) / 2, (c1 - c0) / 2, 17.6, TR, o, rz, .5)
    o2 = ((c0 + c1) / 2, s * a2, 0); wall(-(c1 - c0) / 2, (c1 - c0) / 2, 0, 8.0, 1.0, ST, [((x - o[0]) * f, 3.2, 1.9, 3.1, "round") for x in (66.4, 71.4, 76.4)], o2, rz, GL, TR); corbels(-(c1 - c0) / 2, (c1 - c0) / 2, 8.0, TR, o2, rz, .5)
    shed(c0, c1, s * (a2 + .7), 8.1, s * n2, 11.4, SL)
    # choir tower stump beside the transept, roofed low since 1822
    X = x2 + 2.4; Y = s * 8.9; wall(-3.1, 3.1, 0, 22.4, 1.0, ST, [(0, 11.7, 1.7, 3.7, "round"), (0, 17.6, 1.7, 3.7, "round")], (X, Y + s * 2.6, 0), rz, GL, TR)
    bx(X - 3.1, X - 2.2, Y - 2.6, Y + 2.6, 0, 22.4, ST); bx(X + 2.2, X + 3.1, Y - 2.6, Y + 2.6, 0, 22.4, ST); bx(X - 3.1, X + 3.1, Y - s * 2.6 - .5, Y - s * 2.6 + .5, 0, 22.4, ST); corbels(-3.1, 3.1, 22.4, TR, (X, Y + s * 2.6, 0), rz, .5); pyramid(X, Y, 22.6, 3.7, 3.7, 2.6, SL)
N = 5
for i in range(N):                         # apse wall, ambulatory with chapels, radial flying buttresses
    a = -Q + math.pi * (i + .5) / N; rz = a + Q; L = 2 * R * math.tan(math.pi / N / 2)
    wall(-L / 2 - .15, L / 2 + .15, 8, 17.6, .9, ST, [(0, 11.6, 1.5, 4.6, "pointed")], (c1 + math.cos(a) * R, math.sin(a) * R, 0), rz, GL, TR, .2); corbels(-L / 2, L / 2, 17.6, TR, (c1 + math.cos(a) * R, math.sin(a) * R, 0), rz, .45)
    R2 = a2; lathe(nm("ch"), [(2.75, 0), (2.75, 6.9), (0, 6.9)], ST, (c1 + math.cos(a) * (R2 - .2), math.sin(a) * (R2 - .2), 0), 20); pyramid(c1 + math.cos(a) * (R2 - .2), math.sin(a) * (R2 - .2), 6.9, 3.1, 3.1, 2.4, SL, 20)
    for q in (-.55, 0, .55): b = a + q; X, Y = c1 + math.cos(a) * (R2 - .2) + 2.78 * math.cos(b), math.sin(a) * (R2 - .2) + 2.78 * math.sin(b); plate(arch_pts(0, 2.6, .85, 2.9, "pointed"), [], .1, GL, (X, Y, 0), b + Q)
bm = bmesh.new(); ap = bm.verts.new((c1, 0, 21.55)); rim = [bm.verts.new((c1 + math.cos(-Q + math.pi * i / 20) * (R + .7), math.sin(-Q + math.pi * i / 20) * (R + .7), 17.7)) for i in range(21)]
for i in range(20): bm.faces.new((rim[i], rim[i + 1], ap))
mesh_from_bm("apse", bm, SL)
bm = bmesh.new(); A = [bm.verts.new((c1 + math.cos(-Q + math.pi * i / 20) * R, math.sin(-Q + math.pi * i / 20) * R, 11.4)) for i in range(21)]; C = [bm.verts.new((c1 + math.cos(-Q + math.pi * i / 20) * (a2 + .4), math.sin(-Q + math.pi * i / 20) * (a2 + .4), 8.0)) for i in range(21)]
for i in range(20): bm.faces.new((C[i], C[i + 1], A[i + 1], A[i]))
mesh_from_bm("amb", bm, SL)
def fly(px, py, a):
    """Flying buttress: a pier over the aisle wall and a quarter-arch to the clerestory."""
    P = [(0, 0), (1.1, 0), (1.1, 11.2), (.2, 12.4), (-5.2, 16.3), (-5.2, 15.0)] + [(-5.2 + 5.2 * (1 - math.cos(t)), 10.2 + 4.8 * math.cos(math.pi / 2 - t) if False else 10.0 + 5.0 * math.cos(t)) for t in [Q * i / 8 for i in range(9)]][1:]
    prism(nm("fl"), P, .75, ST, (px, py, 0), rx=Q, rz=a)
for s in (-1, 1):
    for x in (64.2, 69.1, 74.0, 79.0): fly(x, s * (a2 + .2), s * Q)
for i in range(N + 1): a = -Q + math.pi * i / N; fly(c1 + math.cos(a) * (a2 + .2), math.sin(a) * (a2 + .2), a)
finish("m/_raw_sgdp.glb", samples=10)
