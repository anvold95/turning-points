"""The Propylaia of the Acropolis seen from the west (Mnesikles, 437-432 BC), with its two wings, the bastion and little temple of Athena Nike, and the ramp.
   Metres; front = -Y; z = 0 is the floor of the west porch. python3.11 blender/propylaia.py -> m/_raw_propylaia.glb"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
from _common import *
MA = M("marble", (.88, .85, .78), .55); M2 = M("marble_shade", (.80, .77, .70), .6); BL = M("paint_blue", (.12, .2, .42), .6); RD = M("paint_red", (.55, .16, .12), .6); TI = M("roof", (.84, .80, .72), .6); DK = M("inside_dark", (.12, .1, .09), .9); LI = M("limestone", (.80, .74, .62), .85)
def col(x, y, h, r, z=0):
    fluted_shaft(nm("s"), h * .9, r, r * .78, 20, MA, (x, y, z), 40, 4, r * .06, .012); lathe(nm("c"), [(r * .78, 0), (r * .82, h * .015), (r * 1.15, h * .055), (r * 1.15, h * .06), (.001, h * .06)], MA, (x, y, z + h * .9), 20); bx(x - r * 1.2, x + r * 1.2, y - r * 1.2, y + r * 1.2, z + h * .96, z + h, MA)
def entab(x0, x1, y0, y1, z, h, n, sides=True):
    bx(x0, x1, y0, y1, z, z + h * .42, MA); bx(x0 - .04, x1 + .04, y0 - .04, y1 + .04, z + h * .42, z + h * .47, RD); bx(x0, x1, y0, y1, z + h * .47, z + h * .88, M2)
    for i in range(n): u = x0 + (x1 - x0) * (i + .5) / n; bx(u - h * .1, u + h * .1, y0 - .09, y0 + .05, z + h * .47, z + h * .88, BL)
    if sides:
        m = max(2, round((y1 - y0) / ((x1 - x0) / n)))
        for i in range(m): v = y0 + (y1 - y0) * (i + .5) / m; [bx(*( (x0 - .09, x0 + .05) if q < 0 else (x1 - .05, x1 + .09)), v - h * .1, v + h * .1, z + h * .47, z + h * .88, BL) for q in (-1, 1)]
    bx(x0 - h * .22, x1 + h * .22, y0 - h * .22, y1 + h * .22, z + h * .88, z + h, MA)
def gab(x0, x1, y0, y1, z, rise, ov):
    xm = (x0 + x1) / 2; hw = (x1 - x0) / 2 + ov; prism(nm("pd"), [(-hw + .3, 0), (hw - .3, 0), (0, rise - .1)], y1 - y0 - .8, M2, (xm, (y0 + y1) / 2, z), rz=0); L = math.hypot(hw, rise); a = math.atan2(rise, hw)
    for q in (-1, 1): o = box(nm("r"), L + .1, y1 - y0 + ov, .32, (xm + q * hw / 2, (y0 + y1) / 2, z + rise / 2 + .1), TI); o.rotation_euler = (0, q * a, 0)
    for x, h in ((xm, rise + .2), (x0 - ov + .3, .2), (x1 + ov - .3, .2)): lathe(nm("ak"), [(.001, 0), (.35, 0), (.2, .3), (.5, .9), (.001, 1.5)], MA, (x, y0 - ov / 2 + .3, z + h), 8)
# rock-cut foundation and steps
bx(-27, 25, .5, 26, -16, -.9, LI); [bx(-10.8 - k * .0, 10.8, -1.6 - k * .45, 2, -.32 * (k + 1), -.32 * k, MA) for k in range(4)]; bx(-11, 11, -1.2, 25, -1.0, 0, M2)
H = 8.8; X = [-9.05, -5.42, -2.72 + 0, 2.72, 5.42 + 0, 9.05]; X = [-9.0, -5.4, -2.7, 2.7, 5.4, 9.0]
for x in X: col(x, 0, H, .78)
entab(-10.1, 10.1, -.95, 24.5, H, 2.6, 13); gab(-10.1, 10.1, -.95, 24.5, H + 2.6, 2.7, .9)
for q in (-1, 1): bx(q * 9.6 - .5, q * 9.6 + .5, 1.6, 23.5, 0, H, MA)
wall(-9.6, 9.6, 0, H, 1.0, MA, [(0, .05, 4.2, 7.3, "flat"), (-3.9, .05, 2.7, 5.4, "flat"), (3.9, .05, 2.7, 5.4, "flat"), (-7.1, .05, 1.5, 3.4, "flat"), (7.1, .05, 1.5, 3.4, "flat")], (0, 14.6, 0)); bx(-9, 9, 15.4, 15.6, 0, H, DK)
for q in (-1, 1): [col(q * 2.7, y, H * 1.05, .5) for y in (4.2, 8, 11.6)]
for x in X: col(x, 23.6, H * .97, .74, .2)
# wings: the picture gallery to the north (left as you climb), the shorter one to the south
def wing(q, deep):
    w = 5.9; hx = q * 11.6; bx(min(hx, hx + q * 12), max(hx, hx + q * 12), -7.6 if deep else -3.8, 6, -14, -.6, LI); a, b = sorted((hx + q * .2, hx + q * 11.6)); y0 = -7.2; y1 = 5.4
    bx(a, b, 1.2, y1, -.6, w, MA); [col(hx + q * .9, y, w, .52) for y in (-6.4, -3.9, -1.4)]; bx(*sorted((hx + q * 4.6, hx + q * 11.6)), y0 if deep else -3.4, 1.2, -.6, w, MA); entab(a, b, y0, y1, w, 1.7, 7); pyramid((a + b) / 2, (y0 + y1) / 2, w + 1.7, (b - a) / 2 + .5, (y1 - y0) / 2 + .5, 2.2, TI)
wing(-1, True); wing(1, False)
# the bastion of Athena Nike, and her small Ionic temple looking over the ramp
bx(13, 25, -21, -6, -15, -1.4, LI); bx(12.8, 25.2, -21.2, -5.8, -1.6, -1.2, MA)
def ion(x, y): cyl = lathe(nm("i"), [(.36, 0), (.38, .1), (.3, .2), (.27, .3), (.23, 3.5), (.25, 3.55)], MA, (x, y, -.7), 16); bx(x - .42, x + .42, y - .3, y + .3, 2.85, 3.3, MA)
[bx(16 - k * .3, 21.8 + k * .3, -18.2 - k * .3, -9 + k * .3, -1.0 - k * .2, -.7 - k * .2, MA) for k in range(3)]; bx(16.6, 21.2, -16.2, -11, -.7, 3.3, MA); [ion(x, y) for x in (16.6, 18.1, 19.7, 21.2) for y in (-17.8, -9.4)]; bx(16.2, 21.6, -18.2, -9, 3.3, 3.75, MA); bx(16.2, 21.6, -18.2, -9, 3.75, 4.2, BL); bx(15.9, 21.9, -18.5, -8.7, 4.2, 4.4, MA); gab(16.2, 21.6, -18.2, -9, 4.4, 1.0, .3)
# the ramp: a broad rising way between low walls, with crosswise ribs
prism(nm("rp"), [(-2.9, -1.3), (-46, -27), (-46, -34), (-2.9, -30)], 20, LI, (0, 0, 0), rz=math.pi / 2) if 0 else None
L = 50.3; a = math.atan2(25.7, 43.1); o = box(nm("rp"), 20, L, 9, (0, -24.5 , -14.2 - 4.5 / math.cos(a)), LI); o.rotation_euler = (a, 0, 0)
for k in range(26): t = k / 26; o = box(nm("rb"), 9.6, .5, .3, (0, -2.9 - 43.1 * t, -1.35 - 25.7 * t), MA); o.rotation_euler = (a, 0, 0)
for q in (-1, 1): o = box(nm("rw"), 1.1, L, 2.2, (q * 9.6, -24.5, -13.8), M2); o.rotation_euler = (a, 0, 0)
finish(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", "_raw_propylaia.glb"), 12)
