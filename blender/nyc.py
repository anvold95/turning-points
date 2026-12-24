"""Washington Square, New York, 2017: the arch, the Row, tenements with fire escapes, a loft block, Judson church, towers and street things.
python3.11 blender/nyc.py arch|row1|row2|ten1|ten2|ten3|ten4|loft|judson|fifth|esb|wtc|cab|props...   -> m/_raw_ny_<name>.glb   (metres, front = -Y)"""
import sys, random
from _kit import *
N = sys.argv[1]; random.seed(N)
RED = M("brick_red", (.62, .27, .19)); DRK = M("brick_dark", (.42, .2, .16)); BUFF = M("brick_buff", (.86, .68, .44)); LIME = M("limestone_ny", (.9, .83, .7)); MAR = M("marble_ny", (.97, .93, .84)); BRN = M("stone", (.5, .32, .24))
IRON = M("iron", (.035, .04, .045), .5, .3); GLASS_ = M("glass", (.09, .13, .18), .1); WHITE = M("paint_white", (.9, .89, .85), .6); WOOD = M("wood", (.45, .28, .15)); TAR = M("roof_tar", (.2, .2, .22), .95)
def P(n, c, r=.55, m=0): return M(n, c, r, m)
def txt(s, x, y, z, size, mat, d=.05, rz=0, align="CENTER"):
    cu = bpy.data.curves.new(nm("t"), "FONT"); cu.body = s; cu.size = size; cu.extrude = d / 2; cu.align_x = align; cu.align_y = "CENTER"; cu.resolution_u = 2
    o = bpy.data.objects.new(nm("t"), cu); link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    ob = link(bpy.data.objects.new(nm("tx"), me)); me.materials.clear(); me.materials.append(mat); ob.location = (x, y, z); ob.rotation_euler = (math.pi / 2, 0, rz); return ob
def cyl(x, y, z0, z1, r0, r1, m, seg=16): return lathe(nm("cy"), [(0.001, 0), (r0, 0), (r1, z1 - z0), (0.001, z1 - z0)], m, (x, y, z0), seg)
def rod(a, b, r, m, seg=8):
    a, b = Vector(a), Vector(b); d = b - a; bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length); o = mesh_from_bm(nm("r"), bm, m, (a + b) / 2); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y"); 
    e = o.rotation_quaternion.to_euler(); o.rotation_mode = "XYZ"; o.rotation_euler = e; return o
def ball(x, y, z, r, m, seg=16, sz=1): return lathe(nm("ba"), [(max(.001, r * math.sin(math.pi * i / 8)), -r * sz * math.cos(math.pi * i / 8)) for i in range(9)], m, (x, y, z), seg)
def sash(x, z, w, h, y, fr=WHITE, sill=LIME, lintel=LIME, sh=.0, blind=True):
    """a double-hung window in an opening whose wall face is at y; frame set back"""
    for q in (-1, 1): bx(x + q * w / 2 - .05, x + q * w / 2 + .05, y + .1, y + .2, z, z + h, fr)
    for k in (0, .5, 1): bx(x - w / 2, x + w / 2, y + .1 + (.05 if k < .5 else 0), y + .2, z + h * k - .045, z + h * k + .045, fr)
    if blind and random.random() < .55: bx(x - w / 2 + .05, x + w / 2 - .05, y + .19, y + .21, z + h * random.choice((.5, .62, .75)), z + h, WHITE)
    if sill: bx(x - w / 2 - .12, x + w / 2 + .12, y - .1, y + .1, z - .14, z, sill)
    if lintel: bx(x - w / 2 - .14, x + w / 2 + .14, y - .05, y + .1, z + h, z + h + .26, lintel)
def cornice(x0, x1, y, z, m, d=.6, h=.8, br=.9):
    prof = [(0, 0), (.1, 0), (.14, h * .18), (.14, h * .5), (d * .55, h * .62), (d * .6, h * .78), (d, h * .84), (d, h), (0, h)]
    o = prism(nm("co"), [(-p[0], p[1]) for p in prof], x1 - x0, m, ((x0 + x1) / 2, y, z), rx=math.pi / 2, rz=math.pi / 2)
    n = max(2, round((x1 - x0) / br))
    for i in range(n + 1): u = x0 + .14 + (x1 - x0 - .28) * i / n; bx(u - .09, u + .09, y - d * .5, y, z + h * .08, z + h * .62, m)
def escape(x0, x1, y, zs, dz, d=1.05):
    """the fire escape: gratings, rails and a flight between each pair of floors"""
    for i, z in enumerate(zs):
        for k in range(9): u = y - .06 - (d - .1) * k / 8; bx(x0, x1, u - .035, u + .035, z - .05, z, IRON)
        for u in (x0, x1): bx(u - .03, u + .03, y - d, y, z - .1, z - .02, IRON); rod((u, y, z - .75), (u, y - d + .1, z - .08), .025, IRON, 6)
        for h in (.5, .95): rod((x0, y - d, z + h), (x1, y - d, z + h), .022, IRON, 6); [rod((u, y, z + h), (u, y - d, z + h), .022, IRON, 6) for u in (x0, x1)]
        n = 11
        for k in range(n + 1): u = x0 + (x1 - x0) * k / n; bx(u - .012, u + .012, y - d - .012, y - d + .012, z, z + .95, IRON)
        if i < len(zs) - 1:
            s = 1 if i % 2 else -1; a, b = (x0 + .5, x1 - 1.0) if s > 0 else (x1 - .5, x0 + 1.0)
            for q in (.3, .8): rod((a, y - q, z), (b, y - q, z + dz), .03, IRON, 6)
            for k in range(1, 11): t = k / 11; u = a + (b - a) * t; bx(u - .1, u + .1, y - .8, y - .3, z + dz * t - .012, z + dz * t + .012, IRON)
    a = x0 + .4; [rod((a + q, y - d + .1, zs[0] - 2.3), (a + q, y - d + .1, zs[0] + .6), .022, IRON, 6) for q in (0, .42)]; [rod((a, y - d + .1, zs[0] - 2.2 + k * .3), (a + .42, y - d + .1, zs[0] - 2.2 + k * .3), .014, IRON, 6) for k in range(9)]
def tank(x, y, z, r=1.5, h=3.2):
    for a in range(4): t = a * math.pi / 2 + .785; rod((x + math.cos(t) * r * .8, y + math.sin(t) * r * .8, z), (x + math.cos(t) * r * .72, y + math.sin(t) * r * .72, z + 2.2), .07, IRON, 6)
    for a in range(4): t, u = a * math.pi / 2 + .785, (a + 1) * math.pi / 2 + .785; rod((x + math.cos(t) * r * .8, y + math.sin(t) * r * .8, z), (x + math.cos(u) * r * .72, y + math.sin(u) * r * .72, z + 2.1), .03, IRON, 6)
    W = M("wood", (.45, .28, .15)); cyl(x, y, z + 2.2, z + 2.35, r * 1.05, r * 1.05, W, 20); lathe(nm("tk"), [(r, 0), (r * .96, h)], W, (x, y, z + 2.35), 20)
    for k in range(5): lathe(nm("hp"), [(r * (1.012 - .04 * k / 5), 0), (r * (1.02 - .04 * k / 5), .03), (r * (1.012 - .04 * k / 5), .06)], IRON, (x, y, z + 2.6 + k * .62), 20)
    lathe(nm("tc"), [(r * 1.08, 0), (.02, 1.15)], TAR, (x, y, z + 2.35 + h), 20)
def roofstuff(w, d, h, big=False):
    bx(-w / 2, w / 2, .0, d, h - .3, h, TAR); [bx(a, b, c, e, h, h + .7, DRK if N != "ten2" else BUFF) for a, b, c, e in ((-w / 2, -w / 2 + .25, 0, d), (w / 2 - .25, w / 2, 0, d), (-w / 2, w / 2, d - .25, d))]
    bx(-w / 2 + .7, -w / 2 + 2.8, d - 4, d - 1.4, h, h + 2.3, RED); cyl(w / 2 - 1.2, d * .5, h, h + 1.6, .22, .22, IRON, 10)
def tenement(w, d, floors, brick, trim, shop, col, sign, scol=(.95, .92, .84), fe=True, segh=False, tk=False, gh=4.1, fh=3.35, awn=None):
    t = .35; h = gh + fh * floors; n = 3 if w < 8 else 4; bay = w / n; wins = []; ww, wh = 1.02, 1.95
    for f in range(floors):
        for i in range(n): wins.append((-w / 2 + bay * (i + .5), gh + fh * f + .85, ww, wh, "seg" if segh and f % 2 else "flat"))
    wall(-w / 2, w / 2, gh, h + .6, t, brick, wins, (0, t / 2, 0), glass=GLASS_)
    for q in wins: sash(q[0], q[1], ww, wh, 0, sill=trim, lintel=trim)
    for f in range(floors): bx(-w / 2, w / 2, -.05, .05, gh + fh * f + .62, gh + fh * f + .72, trim)
    bx(-w / 2, w / 2, t, d, 0, h, brick); cornice(-w / 2, w / 2, 0, h + .1, P("paint_corn", col if sum(col) > .5 else (.2, .28, .24)), .75, 1.1, .95)
    # shopfront: cast-iron piers, plate glass, door to the flats, sign band, awning
    SH = P("paint_shop", col); bx(-w / 2, w / 2, -.12, .25, 3.15, gh, SH); bx(-w / 2, w / 2, -.28, .02, gh - .16, gh, SH); bx(-w / 2, w / 2, -.02, .3, 0, .5, SH)
    door = w / 2 - .85
    for u in (-w / 2 + .14, w / 2 - 1.72, w / 2 - .14): bx(u - .14, u + .14, -.1, .3, 0, 3.2, SH, .02)
    bx(-w / 2 + .28, w / 2 - 1.86, .12, .16, .5, 3.15, GLASS_); m = -w / 4 - .2
    for u in (m - .55, m + .55): bx(u - .05, u + .05, .02, .18, 0, 3.15, SH)
    bx(m - .5, m + .5, .1, .16, .1, 2.4, GLASS_); bx(-w / 2 + .28, w / 2 - 1.86, .02, .18, 2.42, 2.52, SH); bx(door - .62, door + .62, .1, .18, .1, 2.35, P("paint_door", (.35, .1, .08))); bx(door - .62, door + .62, .1, .15, 2.45, 3.15, GLASS_)
    bx(-w / 2 + .3, w / 2 - 1.9, .4, 2.6, .1, .5, WOOD); W2 = P("inside_warm", (.95, .72, .4)); bx(-w / 2 + .3, w / 2 - 1.9, 1.5, 1.6, .5, 3.1, W2)
    txt(sign, -.75, -.17, 3.62, .62, P("letters", scol), .08)
    if awn:
        A = [P("awn_a", awn), P("awn_b", (.94, .92, .86))]; k = 9; L = w - 2.3
        for i in range(k):
            o = prism(nm("aw"), [(0, 0), (-1.35, -.62), (-1.35, -.86), (-1.31, -.86), (-1.31, -.64), (0, -.05)], L / k + .002, A[i % 2], (-w / 2 + .25 + L * (i + .5) / k, -.12, 3.14), rz=math.pi / 2)
    if fe: x0 = -w / 2 + bay * .12; escape(x0, x0 + bay * 1.8, 0, [gh + fh * f + .55 for f in range(floors)], fh)
    for i in range(floors - 1):
        if random.random() < .8: u = -w / 2 + bay * (n - .5); z = gh + fh * i + .85; bx(u - .4, u + .4, -.42, .12, z, z + .42, P("ac", (.72, .73, .72)))
    roofstuff(w, d, h); tk and tank(-.5, d * .45, h, 1.5)
def rowhouse(brick, door, lamp=True):
    """the Row, 1832: red Flemish brick, marble stoop, a porch of two Greek columns, tall parlour windows, a low attic"""
    w, d, t = 8.4, 13, .35; b0 = 1.6; Z = [b0, b0 + 4.3, b0 + 8.0]; h = b0 + 12.1; xs = [-2.65, 0, 2.65]; wins = []
    for i, x in enumerate(xs):
        if i < 2: wins.append((x, b0 + .35, 1.2, 3.0, "flat")); wins.append((x, .35, 1.15, .95, "flat"))
        wins.append((x, Z[1] + .7, 1.15, 2.35, "flat")); wins.append((x, Z[2] + .65, 1.1, 2.05, "flat")); wins.append((x, Z[2] + 3.28, .95, .55, "flat"))
    wall(-w / 2, w / 2, 0, h, t, brick, wins + [(xs[2], b0, 1.6, 3.35, "flat")], (0, t / 2, 0)); [plate(arch_pts(*q), [], .05, GLASS_, (0, .24, 0)) for q in wins]
    for q in wins: sash(q[0], q[1], q[2], q[3], 0, lintel=MAR if q[3] > 1 else None, sill=MAR)
    bx(-w / 2, w / 2, t, d, 0, h - .3, brick); bx(-w / 2, w / 2, -.08, .02, b0 - .22, b0, MAR); cornice(-w / 2, w / 2, 0, h - .1, WHITE, .55, .75, .5)
    x = xs[2]; D = P("paint_door", door)
    for k in range(8): bx(x - 1.3, x + 1.3, -.95 - .3 * (8 - k), 0, k * .2, (k + 1) * .2, MAR)
    for q in (-1, 1):
        bx(x + q * 1.42 - .14, x + q * 1.42 + .14, -3.35, -.0, 0, .35, MAR); fluted_shaft(nm("fs"), 2.95, .2, .165, 16, MAR, (x + q * 1.02, -.72, b0 + .12), 48, 5); bx(x + q * 1.02 - .28, x + q * 1.02 + .28, -1.0, -.44, b0, b0 + .14, MAR); lathe(nm("cp"), [(.17, 0), (.27, .1), (.27, .14)], MAR, (x + q * 1.02, -.72, b0 + 3.05), 20); bx(x + q * 1.02 - .29, x + q * 1.02 + .29, -1.01, -.43, b0 + 3.18, b0 + 3.28, MAR); bx(x + q * .92 - .13, x + q * .92 + .13, -.12, .05, b0, b0 + 3.3, MAR)
        rod((x + q * 1.42, -3.2, 1.0), (x + q * 1.42, -.9, b0 + 1.0), .03, IRON, 8); cyl(x + q * 1.42, -3.25, 0, 1.25, .06, .05, IRON, 10); ball(x + q * 1.42, -3.25, 1.32, .09, IRON, 10)
        for k in range(8): yy = -3.1 + k * .3; z = .35 + (b0 - .2) * k / 8; bx(x + q * 1.42 - .012, x + q * 1.42 + .012, yy - .012, yy + .012, z, z + .75, IRON)
    bx(x - 1.42, x + 1.42, -1.12, .05, b0 + 3.28, b0 + 3.75, MAR); bx(x - 1.52, x + 1.52, -1.24, .05, b0 + 3.75, b0 + 3.92, MAR); bx(x - .55, x + .55, .12, .2, b0, b0 + 2.35, D, .02)
    for a in (-.26, .26):
        for z0, z1 in ((.25, 1.0), (1.2, 2.15)): bx(x + a - .19, x + a + .19, .08, .13, b0 + z0, b0 + z1, D, .02)
    bx(x - .8, x + .8, .16, .2, b0 + 2.42, b0 + 3.35, GLASS_); [bx(x + q * .68 - .1, x + q * .68 + .1, .16, .2, b0, b0 + 2.35, GLASS_) for q in (-1, 1)]; ball(x + .4, .06, b0 + 1.1, .05, P("brass", (.8, .6, .25), .3, .6), 10)
    # iron fence in front of the area
    for k in range(25): u = -w / 2 + .1 + k * .2; u < x - 1.7 and (bx(u - .013, u + .013, -2.02, -1.99, .1, 1.15, IRON), lathe(nm("sp"), [(.03, 0), (.001, .12)], IRON, (u, -2, 1.15), 5))
    for z in (.2, 1.05): bx(-w / 2, x - 1.5, -2.02, -1.98, z - .02, z + .02, IRON)
    for q in (-1, 1):  # dormers and chimneys
        bx(q * 2 - .7, q * 2 + .7, 1.0, 3, h, h + 1.6, WHITE); bx(q * 2 - .42, q * 2 + .42, .97, 1.03, h + .25, h + 1.3, GLASS_); gable_roof(q * 2 - .7, q * 2 + .7, .9, 3.2, h + 1.6, h + 2.1, M("slate", (.3, .33, .38)), "y", .12)
    o = prism(nm("rf"), [(0, h - .1), (4.6, h + 2.5), (d, h + 2.5), (d, h - .1)], w, M("slate", (.3, .33, .38)), (0, 0, 0), rz=math.pi / 2); bx(-w / 2, -w / 2 + .6, 4.5, 6.5, h, h + 4, brick)
def arch():
    """Washington Arch, Stanford White, 1892: 23.5 m high, the opening 9.1 by 14.3 m"""
    W, D, H = 17.4, 4.2, 23.5; r = 4.57
    out = [(-W / 2, 0), (-r, 0)] + [(-r * math.cos(math.pi * i / 28), 9.7 + r * math.sin(math.pi * i / 28)) for i in range(29)] + [(r, 0), (W / 2, 0), (W / 2, 17.2), (-W / 2, 17.2)]
    plate(out, [], D, MAR, (0, 0, 0))
    for q in (-1, 1):
        s = q * (W / 2 + r) / 2; bx(s - 2.35, s + 2.35, -D / 2 - .35, D / 2 + .35, 0, 1.5, MAR, .04); bx(s - 2.25, s + 2.25, -D / 2 - .22, D / 2 + .22, 1.5, 1.8, MAR); bx(s - 2.3, s + 2.3, -D / 2 - .3, D / 2 + .3, 9.2, 9.7, MAR, .04)
        for f in (-1, 1):
            y = f * (D / 2)
            for u in (-1.75, 1.75): bx(s + u - .28, s + u + .28, y - .1, y + .1, 1.8, 9.2, MAR); bx(s + u - .28, s + u + .28, y - .08, y + .08, 9.8, 16.6, MAR)
            bx(s - 1.2, s + 1.2, y - .06, y + .06, 11.0, 15.4, MAR); lathe(nm("wr"), [(.62, -.08), (.8, 0), (.62, .08), (.5, 0), (.62, -.08)], MAR, (s, y + f * .06, 13.2), 24).rotation_euler = (math.pi / 2, 0, 0)
            # Washington, once as commander and once as president, on the side that looks up Fifth Avenue
            if f > 0:
                y2 = y + .75; bx(s - .9, s + .9, y, y + 1.3, 1.8, 3.1, MAR, .04); lathe(nm("st"), [(.5, 0), (.52, .5), (.38, 1.3), (.42, 2.0), (.5, 2.5), (.2, 2.75), (.17, 2.9)], MAR, (s, y2, 3.1), 14); ball(s, y2, 6.25, .28, MAR, 14, 1.2); [rod((s + a * .48, y2, 5.5), (s + a * .5, y2 + .3, 4.6), .13, MAR, 8) for a in (-1, 1)]
                [(rod((s + a * 1.15, y + .15, 3.4), (s + a * 1.0, y + .18, 6.8), .2, MAR, 8), ball(s + a * 1.0, y + .2, 7.1, .22, MAR, 10)) for a in (-1, 1)]
    for f in (-1, 1):
        y = f * D / 2
        ring = [((r + q) * math.cos(math.pi * i / 30), 9.7 + (r + q) * math.sin(math.pi * i / 30)) for q, rg in ((0, range(31)), (.85, range(30, -1, -1))) for i in rg]; plate(ring, [], .3, MAR, (0, y, 0)); ring = [((r + q) * math.cos(math.pi * i / 30), 9.7 + (r + q) * math.sin(math.pi * i / 30)) for q, rg in ((.62, range(31)), (.95, range(30, -1, -1))) for i in rg]; plate(ring, [], .46, MAR, (0, y, 0))
        prism(nm("key"), [(-.45, 13.9), (.45, 13.9), (.7, 16.1), (-.7, 16.1)], .6, MAR, (0, y, 0)); ball(0, y + f * .4, 15.6, .38, MAR, 12); [prism(nm("wg"), [(0, 15.2), (q * 1.5, 16.4), (q * 1.3, 15.7), (q * .9, 15.1)], .2, MAR, (0, y + f * .35, 0)) for q in (-1, 1)]
        for q in (-1, 1): # flying Victories in the corners above the curve
            rod((q * 3.0, y + f * .1, 14.7), (q * 4.8, y + f * .1, 13.2), .3, MAR, 8); ball(q * 2.65, y + f * .14, 15.05, .24, MAR, 10); prism(nm("vw"), [(q * 3.3, 14.8), (q * 4.4, 16.4), (q * 4.9, 15.6), (q * 4.2, 14.2)], .16, MAR, (0, y + f * .08, 0))
        for i in range(27): u = -W / 2 + .5 + i * (W - 1) / 26; (i % 2 and bx(u - .2, u + .2, y - .1, y + .1, 17.5, 18.1, MAR), i % 2 or ball(u, y + f * .02, 17.8, .16, MAR, 8))
    bx(-W / 2 - .1, W / 2 + .1, -D / 2 - .1, D / 2 + .1, 17.2, 18.5, MAR); bx(-W / 2 - .35, W / 2 + .35, -D / 2 - .35, D / 2 + .35, 18.5, 18.7, MAR)
    for i in range(36): u = -W / 2 - .2 + i * (W + .4) / 35; [bx(u - .14, u + .14, f * (D / 2 + .5) - .18, f * (D / 2 + .5) + .18, 18.7, 18.98, MAR) for f in (-1, 1)]
    bx(-W / 2 - .85, W / 2 + .85, -D / 2 - .85, D / 2 + .85, 18.98, 19.4, MAR, .05); bx(-W / 2 + .1, W / 2 - .1, -D / 2 + .1, D / 2 - .1, 19.4, 22.6, MAR); bx(-W / 2 - .15, W / 2 + .15, -D / 2 - .15, D / 2 + .15, 22.6, 23.1, MAR, .05); bx(-W / 2 + .3, W / 2 - .3, -D / 2 + .3, D / 2 - .3, 23.1, 23.6, MAR)
    INK = P("marble_ink", (.4, .36, .3), .9)
    for f, rz in ((-1, 0), (1, math.pi)):
        y = f * (D / 2 - .08); [txt(s, 0, y, z, .62, INK, .06, rz) for s, z in (("LET US RAISE A STANDARD TO WHICH", 21.9), ("THE WISE AND THE HONEST CAN REPAIR", 21.05), ("THE EVENT IS IN THE HAND OF GOD", 20.2))]; [bx(u - .35, u + .35, y - .12, y + .12, 19.4, 22.6, MAR) for u in (-W / 2 + .55, W / 2 - .55)]
def loft():
    """the Brown Building kind: ten storeys, stone base, brick piers, arched top floor"""
    w, d, n, fl = 24, 18, 7, 9; gh, fh = 5.2, 3.7; h = gh + fh * fl; t = .45; bay = w / n; W1, Wa = [], []
    for f in range(fl):
        for i in range(n):
            x = -w / 2 + bay * (i + .5); (W1 if f < fl - 1 else Wa).append((x, gh + fh * f + .6, 2.35, 2.55 if f < fl - 1 else 2.75, "flat" if f < fl - 1 else "round"))
    wall(-w / 2, w / 2, gh, h + .8, t, BUFF, W1 + Wa, (0, t / 2, 0), glass=GLASS_, trim=LIME)
    for q in W1 + Wa:
        for k in (-1 / 6, 1 / 6): bx(q[0] + q[2] * k - .06, q[0] + q[2] * k + .06, .12, .24, q[1], q[1] + q[3] - (.4 if q[4] == "round" else 0), P("paint_green", (.16, .26, .22)))
        bx(q[0] - q[2] / 2, q[0] + q[2] / 2, .12, .24, q[1] + 1.5, q[1] + 1.62, P("paint_green", (.16, .26, .22))); bx(q[0] - q[2] / 2 - .1, q[0] + q[2] / 2 + .1, -.12, .1, q[1] - .2, q[1], LIME)
    for i in range(n + 1): x = -w / 2 + bay * i; x = max(-w / 2 + .3, min(w / 2 - .3, x)); bx(x - .3, x + .3, -.18, .05, gh, h - 3.6, BUFF)
    gw = [(-w / 2 + bay * (i + .5), .5, 2.5, 3.7, "flat") for i in range(n)]; wall(-w / 2, w / 2, 0, gh, .6, LIME, gw, (0, .2, 0), glass=GLASS_)
    for z in (gh - .3, gh + fh, h - fh - .2): bx(-w / 2 - .1, w / 2 + .1, -.3, .1, z, z + .3, LIME)
    bx(-w / 2, w / 2, t, d, 0, h, BUFF); cornice(-w / 2 - .1, w / 2 + .1, 0, h + .5, LIME, 1.2, 1.5, .8); bx(-w / 2, w / 2, 0, d, h, h + .1, TAR); tank(-4, 8, h, 2.0, 4); tank(5, 11, h, 1.7, 3.6)
    txt("NEW SCHOOL OF EVERYTHING", 0, -.14, 4.55, .5, P("letters_d", (.2, .2, .22)), .06)
    PU = P("flag_violet", (.3, .1, .45)); [(rod((x, -.1, 7.2), (x, -2.2, 8.4), .04, IRON, 8), bx(x - .02, x + .02, -2.1, -.7, 5.6, 7.9, PU)) for x in (-8.6, 0, 8.6)]
def judson():
    """Judson Memorial Church, 1893: yellow Roman brick, white terracotta, a ten-storey bell tower"""
    w, d = 15, 22; h = 14.5; W1 = [(x, 5.6, 2.5, 6.3, "round") for x in (-4.6, 0, 4.6)]; W0 = [(x, 1.4, 1.7, 2.7, "round") for x in (-5, 5)]
    wall(-w / 2, w / 2, 0, h, .6, BUFF, W1 + W0 + [(0, .5, 2.6, 4.2, "round")], (0, .3, 0), trim=MAR, tw=.38); SG = [P("stain_a", (.2, .35, .65)), P("stain_b", (.75, .3, .2)), P("stain_c", (.85, .65, .25))]
    for q in W1:
        for k in range(3): bx(q[0] - q[2] / 2 + q[2] * k / 3, q[0] - q[2] / 2 + q[2] * (k + 1) / 3, .4, .46, q[1], q[1] + q[3], SG[k]); 
        for k in range(1, 5): bx(q[0] - q[2] / 2, q[0] + q[2] / 2, .34, .4, q[1] + k * 1.2 - .05, q[1] + k * 1.2 + .05, IRON)
        for k in (1, 2): bx(q[0] - q[2] / 2 + q[2] * k / 3 - .05, q[0] - q[2] / 2 + q[2] * k / 3 + .05, .34, .4, q[1], q[1] + q[3], IRON)
    [bx(q[0] - q[2] / 2, q[0] + q[2] / 2, .4, .46, q[1], q[1] + q[3], GLASS_) for q in W0]; bx(-1.3, 1.3, .35, .45, .5, 4.7, WOOD)
    for k in range(4): bx(-2.2 + k * .1, 2.2 - k * .1, -1.6 + k * .4, 0, k * .13, (k + 1) * .13, MAR)
    for z in (4.9, 12.9): bx(-w / 2 - .12, w / 2 + .12, -.2, .1, z, z + .35, MAR)
    for i in range(int(w / .8)): bx(-w / 2 + .2 + i * .8, -w / 2 + .6 + i * .8, -.16, .05, 13.3, 13.7, MAR)
    bx(-w / 2, w / 2, .6, d, 0, h, BUFF); gable_roof(-w / 2, w / 2, 0, d, h, h + 4.2, M("tiles", (.65, .32, .2)), "y", .5); plate([(-w / 2, h), (w / 2, h), (0, h + 4.0)], [arch_pts(0, h + .7, 1.6, 1.6, "round")], .5, BUFF, (0, .3, 0)); cornice(-w / 2 - .1, w / 2 + .1, 0, h - .3, MAR, .5, .6, .6)
    tx, s, th = w / 2 + 3.0, 2.9, 40   # the campanile
    for z in range(9):
        z0 = 1 + z * 4.1; k = 1 if z < 3 else 2 if z < 6 else 3; ws = [(-1.5 + 3.0 * (i + .5) / k, z0 + .8, min(1.1, 2.2 / k), 2.5, "round") for i in range(k)]
        for f in range(4):
            a = f * math.pi / 2; wall(-s, s, z0 - (1 if z == 0 else 0), z0 + 4.1, .5, BUFF, ws, (tx + math.sin(a) * (s - .25), 3 - math.cos(a) * (s - .25), 0), a, glass=GLASS_, trim=MAR, tw=.2)
        bx(tx - s - .14, tx + s + .14, 3 - s - .14, 3 + s + .14, z0 + 3.85, z0 + 4.1, MAR)
    bx(tx - s - .5, tx + s + .5, 3 - s - .5, 3 + s + .5, 37.9, 38.5, MAR); prism4(tx, 3, 38.5, s + .3, 3.2, M("tiles", (.65, .32, .2))); rod((tx, 3, 41.5), (tx, 3, 44.6), .1, IRON); rod((tx - .8, 3, 43.8), (tx + .8, 3, 43.8), .1, IRON)
def prism4(x, y, z, r, h, m): o = lathe(nm("py"), [(r * 1.414, 0), (.02, h)], m, (x, y, z), 4); o.rotation_euler = (0, 0, math.pi / 4); return o
def tower(sets, mat, fh, bay, trim, y0=0):
    """a stepped tower: each set (w, d, z0, z1); windows as dark strips between real piers"""
    for w, d, z0, z1 in sets:
        bx(-w / 2 + .25, w / 2 - .25, y0 - d / 2 + .25, y0 + d / 2 - .25, z0, z1 - .2, GLASS_)
        for W, D, a in ((w, d, 0), (d, w, 1)):
            n = max(2, round(W / bay))
            for i in range(n + 1):
                u = -W / 2 + W * i / n; u = max(-W / 2 + .4, min(W / 2 - .4, u))
                for q in (-1, 1): v = q * (D / 2 - .15); (bx(u - .42, u + .42, y0 + v - .2, y0 + v + .2, z0, z1, mat) if not a else bx(v - .2, v + .2, y0 + u - .42, y0 + u + .42, z0, z1, mat))
        z = z0 + fh
        while z < z1 - .5: bx(-w / 2 + .12, w / 2 - .12, y0 - d / 2 + .12, y0 + d / 2 - .12, z - .55, z + .55, mat); z += fh
        bx(-w / 2 - .1, w / 2 + .1, y0 - d / 2 - .1, y0 + d / 2 + .1, z1 - .5, z1 + .5, trim)
if N == "arch": arch()
elif N == "row1": rowhouse(RED, (.05, .09, .08))
elif N == "row2": rowhouse(M("brick_dark", (.5, .22, .17)), (.4, .06, .05))
elif N == "ten1": tenement(7.6, 14, 4, RED, LIME, 0, (.07, .22, .17), "COFFEE", awn=(.08, .3, .22), tk=True)
elif N == "ten2": tenement(9.6, 14, 5, BUFF, BRN, 0, (.45, .07, .06), "RECORDS", scol=(.98, .85, .4), segh=True)
elif N == "ten3": tenement(7.6, 14, 5, M("brick_dark", (.42, .2, .16)), LIME, 0, (.09, .16, .34), "BOOKS", awn=(.1, .22, .5), segh=True)
elif N == "ten4": tenement(9.6, 14, 4, M("brick_red", (.62, .27, .19)), MAR, 0, (.62, .3, .05), "PIZZA  BAGELS", awn=(.75, .16, .1), tk=True)
elif N == "loft": loft()
elif N == "judson": judson()
elif N == "fifth": tower([(30, 22, 0, 46), (22, 18, 46, 66), (14, 13, 66, 84), (8, 8, 84, 92)], BUFF, 3.6, 3.4, LIME)
elif N == "esb":
    tower([(56, 40, 0, 26), (46, 34, 26, 90), (38, 28, 90, 260), (30, 22, 260, 305), (20, 16, 305, 322)], LIME, 7.2, 5.2, LIME); lathe(nm("m"), [(6, 0), (5.4, 34), (4.2, 38), (3, 46), (1, 52), (.7, 80), (.05, 118)], M("zinc", (.6, .65, .7)), (0, 0, 322), 16); [bx(-6.4 * math.cos(a) - .7, -6.4 * math.cos(a) + .7, 6.4 * math.sin(a) - .7, 6.4 * math.sin(a) + .7, 322, 350, LIME) for a in (0, 1.57, 3.14, 4.71)]
elif N == "wtc":
    b, tp, h = 30, 21, 400; bm = bmesh.new(); A = [bm.verts.new((q * b, p * b, 0)) for q, p in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; B_ = [bm.verts.new((x * tp * 1.414, y * tp * 1.414, h)) for x, y in ((0, -1), (1, 0), (0, 1), (-1, 0))]
    for i in range(4): j = (i + 1) % 4; bm.faces.new((A[i], A[j], B_[i])); bm.faces.new((A[j], B_[j], B_[i]))
    bm.faces.new(B_); mesh_from_bm("w", bm, P("glass_sky", (.42, .6, .78), .2, .1)); rod((0, 0, h), (0, 0, h + 124), 1.4, IRON, 8); lathe(nm("rg"), [(9, 0), (9, 4)], IRON, (0, 0, h), 20)
elif N in ("cab", "car"):
    TX = N == "cab"; Y = P("cab_yellow", (.98, .62, .03), .35) if TX else P("car_paint", (.9, .9, .9), .35); K = P("cab_black", (.03, .03, .035), .5); L = 4.9; G = P("glass_car", (.1, .15, .2), .1)
    side = [(-2.45, .42), (-2.42, .95), (-1.5, 1.08), (-.75, 1.62), (.95, 1.66), (1.75, 1.12), (2.42, 1.02), (2.46, .42)]; o = prism(nm("bd"), [(-2.45, .38), (-2.43, .92), (-1.55, 1.05), (1.8, 1.08), (2.42, .98), (2.46, .38)], 1.86, Y, (0, 0, 0)); b = o.modifiers.new("b", "BEVEL"); b.width = .12; b.segments = 3; b.limit_method = "ANGLE"
    o = prism(nm("cb"), [(-1.45, 1.0), (-.78, 1.6), (.92, 1.64), (1.68, 1.05)], 1.58, Y, (0, 0, 0)); b = o.modifiers.new("b", "BEVEL"); b.width = .09; b.segments = 3
    for q in (-1, 1):
        y = q * .8; prism(nm("w1"), [(-1.18, 1.08), (-.72, 1.5), (.02, 1.52), (.02, 1.08)], .03, G, (0, y, 0)); prism(nm("w2"), [(.12, 1.08), (.12, 1.52), (.86, 1.53), (1.32, 1.1)], .03, G, (0, y, 0)); [TX and bx(a, b, q * .94 - .012, q * .94 + .012, .78 + (i % 2) * .09, .87 + (i % 2) * .09, K) for i in range(16) for a, b in ((-1.2 + i * .17, -1.03 + i * .17),)]
        for x in (-1.5, 1.52): o = cyl(x, q * .78, 0, .24, .36, .36, K, 20); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, q * .82 + .12, .36); o = cyl(x, 0, 0, .02, .2, .2, P("rim", (.7, .71, .73), .3, .5), 14); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, q * .945 + .01, .36)
        if TX: txt("TAXI", -.2 * q - .3, q * .947, .6, .26, K, .02, 0 if q < 0 else math.pi)
        bx(-2.47, -2.41, q * .66 - .2, q * .66 + .2, .66, .84, P("lamp_w", (1, .97, .85), .2)); bx(2.41, 2.48, q * .7 - .16, q * .7 + .16, .7, .92, P("lamp_r", (.85, .06, .05), .3)); bx(-.86, -.74, q * .98 - .08, q * .98 + .08, 1.08, 1.22, Y, .03)
    o = prism(nm("ws"), [(-1.36, 1.09), (-.8, 1.585), (-.83, 1.61), (-1.4, 1.11)], 1.36, G, (0, 0, 0)); prism(nm("rs"), [(.98, 1.6), (1.62, 1.1), (1.66, 1.12), (1.0, 1.63)], 1.36, G, (0, 0, 0)); bx(-2.5, -2.4, -.85, .85, .4, .58, K); bx(2.42, 2.5, -.85, .85, .42, .6, K); TX and bx(-.32, .32, -.22, .22, 1.66, 1.88, P("lamp_w", (1, .97, .85), .2), .04); TX and txt("7V84", 0, -.232, 1.77, .17, K, .01)
elif N == "hydrant":
    R = P("hyd", (.68, .09, .06), .5); S_ = P("hyd_cap", (.75, .76, .78), .35, .5); lathe("a", [(.2, 0), (.2, .07), (.13, .09), (.12, .55), (.17, .57), (.17, .62), (.15, .64), (.12, .76), (.05, .83), (.001, .84)], R, (0, 0, 0), 18); [(rod((q * .1, 0, .47), (q * .27, 0, .47), .065, S_, 12)) for q in (-1, 1)]; rod((0, 0, .4), (0, -.24, .4), .085, S_, 12); cyl(0, 0, .83, .92, .035, .035, S_, 5)
elif N == "subway":
    GR = P("sub_green", (.03, .17, .1), .45); GL = P("globe_green", (.25, .85, .4), .2); BK = P("sub_black", (.03, .03, .03), .5)
    for q in (-1, 1):
        for h in (.12, .6, 1.12): rod((-2.3, q * 1.05, h), (2.3, q * 1.05, h), .035, GR)
        for k in range(24): u = -2.3 + k * .2; bx(u - .014, u + .014, q * 1.05 - .014, q * 1.05 + .014, .1, 1.12, GR)
        for x in (-2.3, 2.3): cyl(x, q * 1.05, 0, 1.3, .07, .06, GR, 10)
        cyl(-2.3, q * 1.05, 1.3, 2.7, .055, .05, GR, 10); ball(-2.3, q * 1.05, 2.93, .24, GL, 18); lathe(nm("gb"), [(.25, 0), (.26, .05), (.25, .1)], P("globe_white", (.95, .95, .92), .3), (-2.3, q * 1.05, 2.72), 18)
    for h in (.12, .6, 1.12): rod((2.3, -1.05, h), (2.3, 1.05, h), .035, GR)
    bx(-2.35, -2.25, -1.0, 1.0, 2.15, 2.62, BK); txt("West 4 St", -2.36, .05, 2.42, .27, P("letters_w", (.97, .97, .95)), .02, -math.pi / 2); [(lambda o: setattr(o, "rotation_euler", (0, -math.pi / 2, 0)))(cyl(-2.37, .72 - i * .3, 2.2, 2.215, .095, .095, P(c, col), 16)) for i, (c, col) in enumerate((("s_a", (.05, .22, .65)), ("s_b", (.95, .4, .05)), ("s_c", (.95, .4, .05))))]
    CO = M("paving", (.62, .6, .57)); bx(-2.3, 2.4, -1.15, -1.0, 0, .12, CO); bx(-2.3, 2.4, 1.0, 1.15, 0, .12, CO); bx(2.25, 2.4, -1, 1, 0, .12, CO); DK = P("hole", (.02, .02, .025), 1); bx(-2.2, 2.25, -1, 1, .005, .02, DK); [bx(-2.2 + k * .3, -1.95 + k * .3, -1, 1, .02, .03 + .0 * k, CO) for k in range(5)]
elif N == "cart":
    ST = P("steel", (.75, .77, .8), .3, .5); RB = [P("umb_r", (.85, .1, .07)), P("umb_y", (.98, .75, .1))]; bx(-.95, .95, -.45, .45, .45, 1.1, ST, .03); bx(-1.0, 1.0, -.5, .5, 1.08, 1.14, ST); bx(-.9, .1, -.46, -.44, .55, 1.0, RB[1]); txt("HOT DOGS", -.4, -.47, .78, .19, P("umb_r", (.85, .1, .07)), .02)
    for x in (-.6, .6): [(lambda o: (setattr(o, "rotation_euler", (math.pi / 2, 0, 0)), setattr(o, "location", (x, q * .46 + .04, .27))))(cyl(0, 0, 0, .08, .27, .27, IRON, 16)) for q in (-1, 1)]
    cyl(.35, 0, 1.1, 2.5, .025, .025, ST, 8); n = 8
    for i in range(n): a, b = i / n * math.tau, (i + 1) / n * math.tau; bm = bmesh.new(); V = [bm.verts.new(v) for v in ((0, 0, .5), (1.25 * math.cos(a), 1.25 * math.sin(a), 0), (1.25 * math.cos(b), 1.25 * math.sin(b), 0), (1.25 * math.cos(b), 1.25 * math.sin(b), -.16), (1.25 * math.cos(a), 1.25 * math.sin(a), -.16), (0, 0, .47))]; bm.faces.new((V[0], V[1], V[2])); bm.faces.new((V[1], V[4], V[3], V[2])); bm.faces.new((V[5], V[2], V[1])); mesh_from_bm(nm("um"), bm, RB[i % 2], (.35, 0, 2.3))
    for i in range(5): cyl(-.7 + i * .16, .15, 1.14, 1.34, .05, .05, [RB[0], RB[1], P("grn", (.2, .5, .15))][i % 3], 8)
    bx(.55, .85, -.2, .2, 1.14, 1.4, ST, .03)
elif N == "mail": B = P("mail_blue", (.05, .16, .5), .4); bx(-.28, .28, -.26, .26, .18, 1.0, B, .02); o = cyl(0, 0, 0, .56, .26, .26, B, 24); o.rotation_euler = (0, math.pi / 2, 0); o.location = (-.28, 0, 1.0); [bx(a - .03, a + .03, b - .03, b + .03, 0, .2, B) for a in (-.24, .24) for b in (-.22, .22)]; bx(-.2, .2, -.28, -.25, 1.0, 1.06, P("mail_w", (.9, .9, .9))); txt("US MAIL", 0, -.27, .72, .13, P("mail_w", (.9, .9, .9)), .01)
elif N == "lamp":
    lathe("a", [(.24, 0), (.24, .1), (.17, .2), (.19, .5), (.12, .75), (.07, 1.0), (.055, 3.2), (.07, 3.25), (.05, 3.4), (.05, 3.7)], IRON, (0, 0, 0), 14); Pp = [(0, 3.7)] + [(.55 - .55 * math.cos(a), 3.7 + .62 * math.sin(a)) for a in [math.pi * k / 10 for k in range(1, 10)]] + [(1.1, 3.62)]
    for a, b in zip(Pp, Pp[1:]): rod((a[0], 0, a[1]), (b[0], 0, b[1]), .035, IRON, 8)
    lathe("s", [(.05, .2), (.1, .12), (.28, 0), (.28, -.03)], IRON, (1.1, 0, 3.42), 16); ball(1.1, 0, 3.32, .19, P("bulb", (1, .93, .75), .2), 16)
elif N == "signal":
    K = P("sig_y", (.93, .66, .05), .45); cyl(0, 0, 0, 5.6, .09, .07, P("steel_g", (.5, .53, .53), .4, .3), 12); rod((0, 0, 5.2), (0, -4.6, 5.7), .05, P("steel_g", (.5, .53, .53), .4, .3)); rod((0, 0, 5.75), (0, -2.6, 5.5), .02, IRON)
    for y, z in ((-4.4, 4.9), (-.28, 2.6)):
        bx(-.17, .17, y - .15, y + .15, z - .5, z + .5, K, .02)
        for i, c in enumerate(((.9, .08, .05), (.95, .6, .05), (.1, .75, .3))): [(lambda o: (setattr(o, "rotation_euler", (0, math.pi / 2, 0)), setattr(o, "location", (q * .2 - .02, y, z + .32 - i * .32))))(cyl(0, 0, 0, .04, .1, .1, P(f"sig{i}", c, .3), 14)) for q in (-1, 1)]
    SG = P("street_green", (.0, .28, .16), .5); LW = P("letters_w", (.97, .97, .95)); bx(-1.15, 1.15, -.02, .02, 3.55, 3.85, SG); txt("WASHINGTON SQ", 0, -.03, 3.7, .2, LW, .01); txt("WASHINGTON SQ", 0, .03, 3.7, .2, LW, .01, math.pi); bx(-.02, .02, -1.0, 1.0, 3.9, 4.2, SG); txt("FIFTH AV", .03, 0, 4.05, .2, LW, .01, math.pi / 2); txt("FIFTH AV", -.03, 0, 4.05, .2, LW, .01, -math.pi / 2)
elif N == "bench":
    for i in range(4): bx(-1.1, 1.1, -.42 + i * .125, -.32 + i * .125, .44, .49, WOOD, .01)
    for i in range(3): o = bx(-1.1, 1.1, .1 + i * .035, .145 + i * .035, .58 + i * .15, .7 + i * .15, WOOD, .01)
    for x in (-1.0, 0, 1.0): bx(x - .04, x + .04, -.42, .1, .38, .44, IRON); bx(x - .04, x + .04, -.4, -.33, 0, .4, IRON); rod((x, .12, 0), (x, .22, 1.05), .04, IRON); lathe(nm("ar"), [(.2, -.03), (.24, 0), (.2, .03), (.16, 0), (.2, -.03)], IRON, (x, -.2, .62), 16).rotation_euler = (0, math.pi / 2, 0)
elif N == "chess":
    CO = M("limestone_ny", (.9, .83, .7)); lathe("t", [(.24, 0), (.16, .1), (.13, .6), (.3, .7)], CO, (0, 0, 0), 16); bx(-.48, .48, -.48, .48, .7, .78, CO, .02); BK, WH = P("ch_b", (.12, .1, .09)), P("ch_w", (.92, .88, .78)); [bx(-.32 + i * .08, -.24 + i * .08, -.32 + j * .08, -.24 + j * .08, .78, .785, BK if (i + j) % 2 else WH) for i in range(8) for j in range(8)]
    for i in range(8):
        for j, m in ((0, WH), (1, WH), (6, BK), (7, BK)):
            if random.random() < .75: jj = j if random.random() < .7 else (j + random.choice((1, 2)) if j < 4 else j - random.choice((1, 2))); hh = .07 if j in (1, 6) else .11; lathe(nm("pc"), [(.028, 0), (.012, .02), (.01, hh * .7), (.02, hh * .8), (.001, hh)], m, (-.28 + i * .08, -.28 + jj * .08, .785), 8)
    for q in (-1, 1): lathe(nm("sl"), [(.22, 0), (.17, .06), (.17, .4), (.24, .44), (.24, .5), (.001, .5)], CO, (0, q * .95, 0), 16)
elif N == "basket":
    [rod((.26 * math.cos(a), .26 * math.sin(a), 0), (.34 * math.cos(a), .34 * math.sin(a), .92), .012, IRON, 5) for a in [k / 20 * math.tau for k in range(20)]]; [lathe(nm("rg"), [(r, z), (r + .02, z + .015), (r, z + .03)], IRON, (0, 0, 0), 20) for r, z in ((.26, 0), (.29, .4), (.34, .9))]; cyl(0, 0, .05, .7, .24, .29, P("bag", (.85, .86, .88), .4), 14)
elif N == "news":
    for i, (c, s) in enumerate((((.75, .08, .06), "VOICE"), ((.05, .25, .6), "TIMES"), ((.95, .65, .05), "FREE"))): x = -.6 + i * .6; m = P(f"nb{i}", c, .4); bx(x - .24, x + .24, -.2, .2, .35, 1.1, m, .02); bx(x - .19, x + .19, -.215, -.19, .68, 1.02, P("paper", (.93, .92, .88))); [bx(x + a - .025, x + a + .025, b - .025, b + .025, 0, .36, m) for a in (-.2, .2) for b in (-.16, .16)]; txt(s, x, -.21, .52, .13, P("letters_w", (.97, .97, .95)), .01)
elif N == "steam":
    A, B = P("st_o", (.95, .32, .05), .6), P("st_w", (.95, .94, .9), .6); [cyl(0, 0, i * .42, (i + 1) * .42, .3, .3, A if i % 2 else B, 20) for i in range(7)]; bx(-.5, .5, -.5, .5, 0, .06, IRON)
elif N == "bikes":
    B = P("citi", (.02, .28, .62), .4); K = P("rub", (.03, .03, .03), .7); S_ = P("steel", (.75, .77, .8), .3, .5)
    for i in range(6):
        x = -2.5 + i; bx(x - .12, x + .12, .55, .8, 0, .9, S_, .03); bx(-3, 3, .5, .9, 0, .05, S_) if i == 0 else None
        for y in (-.62, .42):
            o = lathe(nm("tr"), [(.31, -.02), (.34, 0), (.31, .02), (.29, 0), (.31, -.02)], K, (x, y, .34), 22); o.rotation_euler = (0, math.pi / 2, 0); [rod((x, y, .34), (x, y + .3 * math.cos(a), .34 + .3 * math.sin(a)), .006, S_, 4) for a in [k / 8 * math.tau for k in range(8)]]
        for a, b in (((x, -.62, .34), (x, -.42, .95)), ((x, -.45, .72), (x, .0, .38)), ((x, 0, .38), (x, .42, .34)), ((x, 0, .38), (x, .12, .85)), ((x, .1, .7), (x, .42, .34)), ((x, -.44, .8), (x, .1, .6))): rod(a, b, .032, B, 8)
        bx(x - .06, x + .06, .0, .28, .85, .92, K, .02); rod((x - .27, -.4, .98), (x + .27, -.4, .98), .018, K); bx(x - .18, x + .18, -.85, -.52, .78, 1.02, B, .03); bx(x - .05, x + .05, .1, .7, .68, .72, B)
finish(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", f"_raw_ny_{N}.glb"), 12)
