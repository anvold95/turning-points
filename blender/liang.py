"""Daliang (Wei), c. 320 BC, in metres. Terrace palace after the excavated platforms at Xianyang (no. 6: 11.3 m high, hall c. 1000 m2; the type:
rammed-earth core, timber galleries round every step, one great hall on top). Elevations are CONJECTURE by type: straight roofs (no upturned eaves
before the Tang), eave-tile discs, thick red posts, simple block capitals, white plaster, rammed-earth walls with tiled coping. Front -Y (game +Z)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import *
B = os.environ["B"]; OUT = f"m/_raw_l_{B}.glb"
EA = M("earth_wall", (.72, .56, .36), .95); PL = M("plaster", (.90, .85, .74), .9); RD = M("lacquer", (.36, .11, .08), .6); TI = M("tiles_grey", (.40, .37, .33), .9)
WO = M("wood", (.36, .23, .13), .8); DK = M("inside_dark", (.10, .08, .06), .95); PV = M("paving", (.55, .52, .47), .9); BZ = M("bronze", (.55, .42, .18), .45, .4); GN = M("paint_blue", (.16, .30, .27), .7)

def quad(P, m):                      # a flat roof plane from 3-4 corner points, .22 thick downward
    bm = bmesh.new(); T = [bm.verts.new(p) for p in P]; D = [bm.verts.new((p[0], p[1], p[2] - .22)) for p in P]; n = len(P)
    bm.faces.new(T); bm.faces.new(D[::-1])
    for i in range(n): bm.faces.new((T[i], D[i], D[(i + 1) % n], T[(i + 1) % n]))
    return mesh_from_bm(nm("q"), bm, m)
def hip(cx, cy, hw, hd, ze, rh, m=TI, ribs=True):    # hipped roof, straight slopes, ridge along x; tile rolls and round eave discs
    r = hw - hd; a, b, c, d = (cx - hw, cy - hd, ze), (cx + hw, cy - hd, ze), (cx + hw, cy + hd, ze), (cx - hw, cy + hd, ze); e, f = (cx - r, cy, ze + rh), (cx + r, cy, ze + rh)
    quad([a, b, f, e], m); quad([c, d, e, f], m); quad([b, c, f], m); quad([d, a, e], m)
    bx(cx - r - .3, cx + r + .3, cy - .22, cy + .22, ze + rh - .1, ze + rh + .45, m)
    for p, q in ((a, e), (b, f), (c, f), (d, e)):
        v = Vector(q) - Vector(p); o = box(nm("hr"), v.length, .3, .3, tuple((Vector(p) + Vector(q)) / 2 + Vector((0, 0, .1))), m); o.rotation_euler = (0, -math.asin(v.z / v.length), math.atan2(v.y, v.x))
    if ribs:
        n = int(hw * 2 / 1.1)
        for k in range(1, n):
            u = -hw + k * 2 * hw / n; s = min(1, (hw - abs(u)) / hd); L = hd * s
            for q in (-1, 1):
                o = box(nm("rb"), .16, math.hypot(L, rh * s), .13, (cx + u, cy + q * (hd - L / 2), ze + rh * s / 2 + .05), m); o.rotation_euler = (-q * math.atan2(rh, hd), 0, 0)
                bx(cx + u - .13, cx + u + .13, cy + q * (hd + .02) - .05, cy + q * (hd + .02) + .05, ze - .22, ze + .06, m)
def ringroof(cx, cy, hwi, hdi, hwo, hdo, zi, ze, m=TI):         # a skirt roof round a terrace: inner edge high, outer low
    I = [(cx - hwi, cy - hdi, zi), (cx + hwi, cy - hdi, zi), (cx + hwi, cy + hdi, zi), (cx - hwi, cy + hdi, zi)]; O = [(cx - hwo, cy - hdo, ze), (cx + hwo, cy - hdo, ze), (cx + hwo, cy + hdo, ze), (cx - hwo, cy + hdo, ze)]
    for i in range(4): j = (i + 1) % 4; quad([O[i], O[j], I[j], I[i]], m)
    n = int(hwo * 2 / 1.4)
    for k in range(1, n):
        u = -hwo + k * 2 * hwo / n
        if abs(u) > hwi: continue
        for q in (-1, 1):
            o = box(nm("rb"), .16, math.hypot(hdo - hdi, zi - ze), .12, (cx + u, cy + q * (hdo + hdi) / 2, (zi + ze) / 2 + .05), m); o.rotation_euler = (-q * math.atan2(zi - ze, hdo - hdi), 0, 0)
def post(x, y, z, h, r=.24, m=RD, seg=10):
    lathe(nm("p"), [(r * 1.5, 0), (r * 1.5, .1), (r * .98, .14), (r, h - .5), (0, h - .5)], m, (x, y, z), seg=seg); bx(x - r * 1.6, x + r * 1.6, y - r * 1.2, y + r * 1.2, z + h - .5, z + h - .25, GN); bx(x - r * 2.6, x + r * 2.6, y - r * .9, y + r * .9, z + h - .25, z + h, GN)
def screen(u0, u1, z0, z1, org, rz):                            # lattice window panel between posts
    wall(u0, u1, z0, z1, .12, WO, [((u0 + u1) / 2, z0 + .9, (u1 - u0) - .4, z1 - z0 - 1.2, "flat")], org, rz, None)
    n = max(3, int((u1 - u0) / .45)); c, s = math.cos(rz), math.sin(rz)
    for k in range(1, n):
        u = u0 + k * (u1 - u0) / n; box(nm("l"), .06, .06, z1 - z0 - 1.2, (org[0] + c * u, org[1] + s * u, (z0 + .9 + z1 - .3) / 2), WO, rz=rz)
    for z in frange(z0 + 1.2, z1 - .6, 4): box(nm("l"), u1 - u0 - .4, .05, .06, (org[0] + c * (u0 + u1) / 2, org[1] + s * (u0 + u1) / 2, z), WO, rz=rz)
def hall(cx, cy, z, w, d, nx, ny, ch, rh, ov=2.0, low=None, open_front=True):
    """post-and-beam hall: posts all round, plastered back and sides, lattice front with an open middle bay"""
    hw, hd = w / 2, d / 2; bay = w / nx
    for i in range(nx + 1):
        for q in (-1, 1): post(cx - hw + i * bay, cy + q * hd, z, ch, .3 if w > 20 else .22)
    for j in range(1, ny):
        for q in (-1, 1): post(cx + q * hw, cy - hd + j * d / ny, z, ch, .3 if w > 20 else .22)
    bx(cx - hw - .3, cx + hw + .3, cy - hd - .22, cy - hd + .22, z + ch, z + ch + .4, RD); bx(cx - hw - .3, cx + hw + .3, cy + hd - .22, cy + hd + .22, z + ch, z + ch + .4, RD)
    for q in (-1, 1): bx(cx + q * hw - .22, cx + q * hw + .22, cy - hd, cy + hd, z + ch, z + ch + .4, RD); wall(-hd, hd, z, z + ch, .3, PL, [], (cx + q * (hw - .35), cy, 0), math.pi / 2)
    wall(-hw, hw, z, z + ch, .3, PL, [], (cx, cy + hd - .35, 0), 0); bx(cx - hw, cx + hw, cy + hd - .56, cy + hd - .5, z, z + .9, RD)
    for i in range(nx):
        u0 = -hw + i * bay + .25; u1 = u0 + bay - .5
        if i == nx // 2 and open_front: continue
        screen(u0, u1, z, z + ch - .6, (cx, cy - hd + .1, 0), 0)
    bx(cx - hw, cx + hw, cy - hd, cy - hd + .16, z + ch - .6, z + ch, PL)
    n = int(w / .9)
    for k in range(n + 1): x = cx - hw - ov + .4 + k * (w + 2 * ov - .8) / n; [bx(x - .08, x + .08, cy + q * hd - (.1 if q > 0 else ov - .2), cy + q * hd + (ov - .2 if q > 0 else .1), z + ch + .32, z + ch + .48, WO) for q in (-1, 1)]
    hip(cx, cy, hw + ov, hd + ov, z + ch + .55, rh)
def stair(x0, x1, y0, y1, z, n, m=PV):
    for k in range(n): bx(x0, x1, y0 + (y1 - y0) * k / n, y1, z * k / n, z * (k + 1) / n, m)
    for x in (x0 - .35, x1 + .35): prism(nm("bal"), [(y0 - .4, 0), (y1, 0), (y1, z + .7), (y0 - .4, .5)], .6, EA, (x, 0, 0), rx=math.pi / 2, rz=math.pi / 2)

if B == "tai":        # 64 x 52 base, steps at 3.8, 7.5 and 11.3 m, galleries round each, hall 36 x 28 = 1008 m2
    L = [(32, 26, 0, 3.8), (27, 21, 3.8, 7.5), (22, 16.5, 7.5, 11.3)]
    for i, (hx, hy, z0, z1) in enumerate(L):
        gal = 4.0; bx(-hx, hx, -hy, hy, z0, z1, EA); bx(-hx - .15, hx + .15, -hy - .15, hy + .15, z1 - .3, z1 + .02, PV)
        bx(-hx, hx, -hy - .16, -hy - .1, z0, z0 + .9, RD)
    for i in (0, 1):    # galleries stand on the steps against the next core
        hx, hy, z = L[i][0] - .9, L[i][1] - .9, L[i][3]; ix, iy = L[i + 1][0], L[i + 1][1]; h = 2.9
        nx, ny = round(hx * 2 / 3.2), round(hy * 2 / 3.2)
        for k in range(nx + 1):
            for q in (-1, 1):
                x = -hx + k * 2 * hx / nx
                if q < 0 and abs(x) < 5: continue
                post(x, q * hy, z, h, .17, RD, 6)
        for k in range(1, ny):
            for q in (-1, 1): post(q * hx, -hy + k * 2 * hy / ny, z, h, .17, RD, 6)
        for q in (-1, 1): bx(q * hx - .14, q * hx + .14, -hy, hy, z + h, z + h + .26, RD)
        bx(-hx, hx, hy - .14, hy + .14, z + h, z + h + .26, RD); bx(-hx, -5, -hy - .14, -hy + .14, z + h, z + h + .26, RD); bx(5, hx, -hy - .14, -hy + .14, z + h, z + h + .26, RD)
        # skirt roof, left open over the stair
        for q in (-1, 1):
            quad([(q * 5, -hy - 1, z + h + .2), (q * (hx + 1), -hy - 1, z + h + .2), (q * ix, -iy, z + h + 1.3), (q * 5, -iy, z + h + 1.3)][::q], TI)
            quad([(q * (hx + 1), -hy - 1, z + h + .2), (q * (hx + 1), hy + 1, z + h + .2), (q * ix, iy, z + h + 1.3), (q * ix, -iy, z + h + 1.3)][::q], TI)
        quad([(hx + 1, hy + 1, z + h + .2), (-hx - 1, hy + 1, z + h + .2), (-ix, iy, z + h + 1.3), (ix, iy, z + h + 1.3)], TI)
        for k in range(1, 40):
            x = -hx + k * 2 * hx / 40
            if abs(x) < 5.2 or abs(x) > ix: continue
            o = box(nm("rb"), .16, math.hypot(hy + 1 - iy, 1.1), .12, (x, -(hy + 1 + iy) / 2, z + h + .8), TI); o.rotation_euler = (math.atan2(1.1, hy + 1 - iy), 0, 0)
        for k in range(nx):
            x = -hx + (k + .5) * 2 * hx / nx
            if abs(x) > 6 and abs(x) < ix - 1: bx(x - .6, x + .6, -iy - .06, -iy + .02, z, z + 2.1, DK if k % 2 else WO)
    stair(-4.2, 4.2, -40, -16.3, 11.3, 44)
    for x, y in [(-20.5, 0), (20.5, 0)]: bx(x - .1, x + .1, -15.8, 15.8, 11.3, 12.2, RD)
    for q in (-1, 1): bx(min(q * 4.8, q * 21), max(q * 4.8, q * 21), -15.9, -15.7, 12.0, 12.15, RD); [bx(q * u - .07, q * u + .07, -15.87, -15.73, 11.3, 12.1, RD) for u in frange(4.9, 20.9, 9)]
    hall(0, 1, 11.3, 32, 24, 9, 6, 6.0, 6.2, 2.4)
    for i in range(4):
        for j in range(3): post(-9.6 + i * 6.4, -5 + j * 6, 11.3, 7, .36)
    bx(-3.2, 3.2, 6.5, 10, 11.3, 11.9, WO); bx(-1.4, 1.4, 8.6, 9.0, 11.9, 14.2, GN); bx(-1, 1, 7.2, 8.6, 11.9, 12.5, RD)      # dais, screen and seat
elif B == "temple":   # ancestral temple: five-bay hall on a low platform, two steps on the front (east for the host, west for the guest)
    bx(-13, 13, -8.5, 8.5, 0, 1.2, EA); bx(-13.2, 13.2, -8.7, 8.7, 1.0, 1.22, PV); hall(0, 0, 1.2, 21, 12, 5, 3, 4.0, 4.2, 1.7)
    for x in (-5, 5):
        for k in range(5): bx(x - 1.5, x + 1.5, -8.7 - .38 * (k + 1), -8.6, 0, 1.2 - .24 * (k + .5), PV)
elif B == "house":    # a courtyard house, 18 x 24: gate range, two side rooms, main hall at the back, rammed-earth wall with tiled coping
    for q in (-1, 1): bx(q * 9 - .3, q * 9 + .3, -12, 12, 0, 2.6, EA); prism(nm("cp"), [(-.6, 2.6), (.6, 2.6), (0, 3.0)], 24, TI, (q * 9, 0, 0), rx=math.pi / 2)
    bx(-9, 9, 11.7, 12.3, 0, 2.6, EA); bx(-9, -1.4, -12.3, -11.7, 0, 2.6, EA); bx(1.4, 9, -12.3, -11.7, 0, 2.6, EA)
    prism(nm("cp"), [(-.6, 2.6), (.6, 2.6), (0, 3.0)], 7.6, TI, (-5.2, -12, 0), rx=math.pi / 2, rz=math.pi / 2); prism(nm("cp"), [(-.6, 2.6), (.6, 2.6), (0, 3.0)], 7.6, TI, (5.2, -12, 0), rx=math.pi / 2, rz=math.pi / 2)
    for x in (-1.5, 1.5): post(x, -12.9, 0, 2.9, .15, WO, 6); post(x, -11.1, 0, 2.9, .15, WO, 6)
    hip(0, -12, 2.6, 1.7, 3.0, 1.2, TI, False); bx(-1.35, -.1, -12.05, -11.95, 0, 2.5, WO)
    bx(-8, 8, 4.6, 11.4, 0, .5, EA); hall(0, 8.1, .5, 13.5, 5.6, 5, 2, 2.9, 2.3, 1.0); bx(-1.4, 1.4, 4.1, 4.6, 0, .25, PV)
    for q in (-1, 1):
        cx = q * 6.4; bx(cx - 2, cx + 2, -7, 2.4, 0, 2.7, PL); bx(cx - 2.05, cx + 2.05, -7.05, 2.45, 0, .5, EA)
        for y in (-5, -1.6): bx(min(cx - q * 2.04, cx - q * 1.98), max(cx - q * 2.04, cx - q * 1.98), y - .5, y + .5, .1, 2.0, DK); bx(min(cx - q * 2.04, cx - q * 1.98), max(cx - q * 2.04, cx - q * 1.98), y + 1.2, y + 2.2, 1.0, 1.7, WO)
        for s in (-1, 1): quad([(cx + s * 2.7, -7.6, 2.5), (cx + s * 2.7, 3, 2.5), (cx, 3, 4.0), (cx, -7.6, 4.0)][::s], TI)
        for y in (-7.0, 2.4): plate([(cx - 2, 2.7), (cx + 2, 2.7), (cx, 3.8)], [], .2, PL, (0, y, 0))
        bx(cx - .15, cx + .15, -7.6, 3, 3.95, 4.15, TI)
elif B == "wall":     # 20 m of city wall, 9 high, battered, visible lifts of rammed earth
    prism(nm("w"), [(-5.5, 0), (5.5, 0), (3.2, 9), (-3.2, 9)], 20, EA, (0, 0, 0), rx=math.pi / 2, rz=math.pi / 2)
    for z in frange(.9, 8.4, 9): t = 5.5 - z * 2.3 / 9; [bx(-10, 10, q * t - .06, q * t + .06, z, z + .07, WO) for q in (-1, 1)]
    for k in range(8): bx(-9.6 + k * 2.5, -8.2 + k * 2.5, -3.15, -2.6, 9, 10.1, EA)
elif B == "gate":     # timber-framed passage 8 wide between earth bastions, a gate hall above
    for q in (-1, 1): prism(nm("w"), [(-7, 0), (7, 0), (4.8, 9), (-4.8, 9)], 9, EA, (q * 8.5, 0, 0), rx=math.pi / 2, rz=math.pi / 2); [post(q * 3.7, y, 0, 5.8, .24, WO, 8) for y in frange(-5.6, 5.6, 5)]
    bx(-4.2, 4.2, -5.9, 5.9, 5.8, 6.4, WO); bx(-4.2, 4.2, -5.2, 5.2, 6.4, 9, EA); bx(-13, 13, -4.8, 4.8, 8.9, 9.1, PV); hall(0, 0, 9.1, 19, 7, 5, 2, 3.4, 3.2, 1.5)
    for q in (-1, 1): plate([(-1.8, 0), (1.8, 0), (1.8, 5.2), (-1.8, 5.2)], [], .16, RD, (q * 3.4, -3.8, 0), q * 1.4)
elif B == "que":      # gate pillar: earth core faced with plaster, a small timber lookout on top
    prism(nm("w"), [(-2.6, 0), (2.6, 0), (2.1, 9), (-2.1, 9)], 4.6, PL, (0, 0, 0), rx=math.pi / 2, rz=math.pi / 2); bx(-2.8, 2.8, -2.8, 2.8, 0, .8, PV); bx(-2.5, 2.5, -2.5, 2.5, 8.8, 9.2, RD)
    hall(0, 0, 9.2, 4.0, 4.0 - .01, 3, 2, 2.4, 1.9, 1.2, open_front=False)
finish(OUT, int(os.environ.get("SAMP", "24")))
