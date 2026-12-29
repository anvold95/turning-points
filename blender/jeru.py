"""Bezalel Street, Jerusalem, April 1961: Beit Ha'am as it stood during the trial, stone houses with balconies and iron shutters, Nachlaot lanes, buses, radio vans.
python3.11 blender/jeru.py hall|h1|h2|h3|h4|lane|bus|van|jeep|barrier|tower|tent|kiosk|cafe|tank ...  -> m/_raw_je_<name>.glb   (metres, front = -Y)"""
import sys, random, os
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
N = ARG; random.seed(N)
ST = [M("ashlar_a", (.93, .82, .62)), M("ashlar_b", (.97, .88, .71)), M("ashlar_c", (.88, .76, .56))]; TR = M("jstone_trim", (.98, .91, .77)); STEEL = P("shutter_blue", (.16, .36, .5), .5); STG = P("shutter_green", (.17, .36, .28), .5); CONC = M("jconc", (.84, .79, .7)); FR = P("steel_frame", (.2, .24, .27), .4, .3); WARM = P("inside_warm", (.95, .72, .4))
def courses(x0, x1, y, z0, z1, m, hole=lambda x, z: False):
    """the rough-dressed face of Jerusalem stone: every third block stands a little proud"""
    if os.environ.get("LO"): return      # the version for far away has flat walls
    z = z0; r = 0
    while z < z1 - .3:
        x = x0 + (.35 if r % 2 else 0)
        while x < x1 - .5:
            w = random.uniform(.55, .95); 
            if random.random() < .3 and not hole(x + w / 2, z + .16): bx(x + .03, min(x1, x + w) - .03, y - random.uniform(.03, .06), y + .05, z + .03, z + .33, m)
            x += w
        z += .36; r += 1
def jwin(x, z, w, h, kind="flat", sh=None, lit=False):
    for q in (-1, 0, 1): bx(x + q * (w / 2 - .04) - .03, x + q * (w / 2 - .04) + .03, .14, .22, z, z + h - (w / 2 if kind == "round" else 0), FR)
    for k in (0, .66, 1): bx(x - w / 2, x + w / 2, .14, .22, z + h * k - .03, z + h * k + .03, FR) if kind == "flat" or k < 1 else None
    if lit: bx(x - w / 2, x + w / 2, .3, .32, z, z + h, WARM)
    bx(x - w / 2 - .14, x + w / 2 + .14, -.1, .1, z - .16, z, TR)
    if kind == "flat": bx(x - w / 2 - .18, x + w / 2 + .18, -.05, .05, z + h, z + h + .32, TR)
    if sh:
        t = random.random()
        if t < .5:   # trisim half down
            d = h * random.uniform(.2, .7); [bx(x - w / 2, x + w / 2, .02, .06, z + h - k * .07 - .06, z + h - k * .07, sh) for k in range(int(d / .07))]
        else:
            for q in (-1, 1): a = x + q * (w / 2 + w / 4 + .03); bx(a - w / 4, a + w / 4, -.05, -.01, z, z + h, sh); [bx(a - w / 4 + .04, a + w / 4 - .04, -.07, -.04, z + .08 + k * .12, z + .13 + k * .12, sh) for k in range(int(h / .12) - 1)]
def balcony(x0, x1, z, d=1.35, flowers=True, solid=False, cs=True):
    bx(x0, x1, -d, .05, z - .2, z, CONC); cs and [prism(nm("cs"), [(0, z - .2), (-d * .8, z - .2), (0, z - .75)], .16, CONC, (u, 0, 0), rz=math.pi / 2) for u in (x0 + .3, x1 - .3)]
    if solid: bx(x0, x1, -d, -d + .1, z, z + .95, CONC); [bx(u - .05, u + .05, -d, 0, z, z + .95, CONC) for u in (x0 + .05, x1 - .05)]
    else:
        n = round((x1 - x0) / .16); [bx(x0 + (x1 - x0) * k / n - .012, x0 + (x1 - x0) * k / n + .012, -d - .012, -d + .012, z, z + .95, IRON) for k in range(n + 1)]
        rod((x0, -d, z + .95), (x1, -d, z + .95), .025, IRON); [rod((u, 0, z + .95), (u, -d, z + .95), .025, IRON) for u in (x0, x1)]; [bx(u - .012, u + .012, -d * k / 7 - .012, -d * k / 7 + .012, z, z + .95, IRON) for u in (x0, x1) for k in range(1, 7)]
    if flowers:
        CL = P("pot", (.72, .33, .18)); GRN = P("leaf_g", (.16, .42, .14), .9); RD = P("geranium", (.85, .1, .12))
        for k in range(random.randint(2, 4)): u = random.uniform(x0 + .25, x1 - .25); cyl(u, -d + .28, z, z + .26, .11, .15, CL, 10); ball(u, -d + .28, z + .42, .2, GRN, 9); [ball(u + random.uniform(-.15, .15), -d + .24 + random.uniform(-.14, .1), z + .52 + random.uniform(-.06, .1), .05, RD, 6) for _ in range(5)]
def laundry(x0, x1, y, z):
    rod((x0, y, z), (x1, y, z), .008, IRON, 4); u = x0 + .1; C = [P("cl_w", (.95, .94, .9)), P("cl_b", (.35, .5, .72)), P("cl_r", (.8, .3, .25)), P("cl_y", (.93, .78, .4))]
    while u < x1 - .4: w = random.uniform(.3, .6); h = random.uniform(.45, .9); bx(u, u + w, y - .01, y + .01, z - h, z, random.choice(C)); u += w + .08
def roofkit(w, d, h):
    bx(-w / 2, w / 2, 0, d, h - .1, h, CONC); [bx(a, b, c, e, h, h + .75, TR) for a, b, c, e in ((-w / 2, w / 2, 0, .25), (-w / 2, w / 2, d - .25, d), (-w / 2, -w / 2 + .25, .25, d - .25), (w / 2 - .25, w / 2, .25, d - .25))]
    WH = P("tank_w", (.93, .93, .9)); o = cyl(0, 0, 0, 1.5, .42, .42, WH, 18); o.rotation_euler = (0, math.pi / 2, 0); o.location = (-w / 4 - .7, d * .6, h + 1.4); [bx(-w / 4 + a - .04, -w / 4 + a + .04, d * .6 + b - .04, d * .6 + b + .04, h, h + 1.0, IRON) for a in (-.6, .6) for b in (-.3, .3)]
    x, y = w / 4, d * .4; rod((x, y, h), (x, y, h + 2.8), .025, IRON); rod((x - .6, y, h + 2.7), (x + .6, y, h + 2.7), .015, IRON); [rod((x - .5 + k * .25, y - .35, h + 2.7), (x - .5 + k * .25, y + .35, h + 2.7), .01, IRON, 4) for k in range(5)]
def sidewall(L, h, fl, st, sh, back=False):
    """the walls that do not face the street: rough courses, a few small windows, the pipes, whatever was bricked up"""
    import random as r_; R = r_.uniform; HO = []; PIPE = P("drain", (.42, .46, .44), .6); PL = M("jplaster", (.90, .82, .68), .95)
    for f in range(fl):
        for i in range(max(1, int(L // 3.4))):
            if R(0, 1) < (.86 if back else .62): HO.append((-L / 2 + (i + .5) * L / max(1, int(L // 3.4)) + R(-.35, .35), f * 3.6 + (1.5 if f else 1.9), R(.62, .95), R(.85, 1.35), f))
    if R(0, 1) < .6 and not back: x = R(-L * .2, L * .2); HO = [q for q in HO if q[4] or abs(q[0] - x) > 1.5]; HO.append((x, .1, 1.7, 2.5, -1))
    hh = lambda x, z: any(abs(x - q[0]) < q[2] / 2 + .7 and q[1] - .5 < z < q[1] + q[3] + .5 for q in HO)
    keep = random.random; random.random = lambda: keep() * 1.7
    try: courses(-L / 2 + .4, L / 2 - .4, 0, .4, h - .5, st, hh)
    finally: random.random = keep
    for z in [k * .46 for k in range(int((h - .6) / .46))]:      # long and short stones at the corners
        for q in (-1, 1): a = .62 if (int(z / .46) + (q > 0)) % 2 else .34; bx(min(q * L / 2, q * (L / 2 - a)), max(q * L / 2, q * (L / 2 - a)), -.045, .05, z + .02, z + .44, st)
    for x, z, w, hg, f in HO:
        if f < 0:      # a doorway that was walled up long ago
            [prism(nm('vo'), [(x + math.cos(a) * r1, z + hg - w * .5 + math.sin(a) * r1) for a, r1 in ((math.pi * k / 9 + .012, w * .42), (math.pi * k / 9 + .012, w * .42 + (.34 if k == 4 else .27)), (math.pi * (k + 1) / 9 - .012, w * .42 + (.34 if k == 4 else .27)), (math.pi * (k + 1) / 9 - .012, w * .42))], .12, TR, (0, 0, 0)) for k in range(9)]; [bx(x + q * w * .5 - .13, x + q * w * .5 + .13, -.055, .05, z + k * .4, z + k * .4 + .38, TR) for q in (-1, 1) for k in range(4)]; bx(x - w * .42, x + w * .42, -.012, .05, z, z + hg - w * .42, PL); continue
        bx(x - w / 2, x + w / 2, -.012, .03, z, z + hg, GLASS_); [bx(x + q * w / 2 - .035, x + q * w / 2 + .035, -.035, .04, z, z + hg, FR) for q in (-1, 0, 1)]; [bx(x - w / 2, x + w / 2, -.035, .04, z + hg * k - .03, z + hg * k + .03, FR) for k in (0, .62, 1)]
        bx(x - w / 2 - .14, x + w / 2 + .14, -.13, .05, z - .15, z, TR); bx(x - w / 2 - .16, x + w / 2 + .16, -.06, .05, z + hg + .02, z + hg + .30, TR); [bx(x + q * (w / 2 + .10) - .07, x + q * (w / 2 + .10) + .07, -.045, .05, z, z + hg + .02, TR) for q in (-1, 1)]
        if R(0, 1) < .3: [bx(x + k * w / 4 - .012, x + k * w / 4 + .012, -.10, -.075, z + .02, z + hg - .02, IRON) for k in (-1.6, -.8, 0, .8, 1.6)]; [bx(x - w / 2, x + w / 2, -.11, -.07, z + hg * k - .015, z + hg * k + .015, IRON) for k in (.15, .85)]
        elif R(0, 1) < .55: a = x + (w * .75 + .12); bx(a - w * .25, a + w * .25, -.08, -.045, z, z + hg, sh); [bx(a - w * .21, a + w * .21, -.10, -.075, z + .08 + k * .12, z + .13 + k * .12, sh) for k in range(int(hg / .12) - 1)]; a = x - (w * .75 + .12); bx(a - w * .25, a + w * .25, -.08, -.045, z, z + hg, sh); [bx(a - w * .21, a + w * .21, -.10, -.075, z + .08 + k * .12, z + .13 + k * .12, sh) for k in range(int(hg / .12) - 1)]
    x = L / 2 - .75; rod((x, -.10, .25), (x, -.10, h - .5), .05, PIPE, 10); rod((x, -.10, .25), (x, -.32, .10), .05, PIPE, 10); [bx(x - .08, x + .08, -.12, .02, z, z + .05, PIPE) for z in (1.2, 3.6, 6.2, 8.8) if z < h - .6]; bx(x - .14, x + .14, -.22, .02, h - .62, h - .42, PIPE)
    x = -L / 2 + .8; bx(x - .2, x + .2, -.16, .02, 1.35, 1.95, P("meter", (.55, .57, .52), .6)); rod((x, -.05, 1.95), (x, -.05, h - .4), .012, IRON, 5); rod((x, -.05, 3.3), (L / 2 - .4, -.05, 3.36), .010, IRON, 5)
def turned(fn, rz, at):
    from mathutils import Matrix
    b = set(bpy.data.objects); fn(); bpy.context.view_layer.update(); W = Matrix.Translation(at) @ Matrix.Rotation(rz, 4, "Z")
    for o in list(bpy.data.objects):
        if o not in b: o.matrix_world = W @ o.matrix_world
def house(w, d, fl, st, sh, arch=False, bal=((0, 1),), shop=None, stair=False):
    t = .4; fh = 3.6; h = fl * fh + .4; n = 3 if w > 7.5 else 2; bay = w / n; W1 = []
    for f in range(fl):
        for i in range(n):
            x = -w / 2 + bay * (i + .5); b = (f, i) in bal
            if f == 0 and shop: continue
            if f == 0 and i == n - 1: W1.append((x, .15, 1.25, 2.7, "round" if arch else "flat")); continue
            W1.append((x, f * fh + (.25 if b else 1.05), 1.15, 2.5 if b else 1.75, "round" if arch else "flat"))
    holes = W1 + ([(-.78, .15, w - 2.3, 2.75, "flat"), (w / 2 - .95, .15, 1.1, 2.5, "flat")] if shop else [])
    wall(-w / 2, w / 2, 0, h, t, st, holes, (0, t / 2, 0), glass=GLASS_, trim=TR, tw=.2)
    hh = lambda x, z: any(abs(x - q[0]) < q[2] / 2 + .75 and q[1] - .5 < z < q[1] + q[3] + .6 for q in holes); courses(-w / 2, w / 2, 0, .4, h - .3, st, hh)
    for q in W1:
        if q[1] < .2: bx(q[0] - q[2] / 2, q[0] + q[2] / 2, .12, .2, q[1], q[1] + (2.05 if arch else q[3]), sh); [bx(q[0] + a - .02, q[0] + a + .02, .09, .13, q[1] + .3, q[1] + 1.9, FR) for a in (-.3, 0, .3)]
        else: jwin(q[0], q[1], q[2], q[3], q[4], None if arch and random.random() < .4 else sh, random.random() < .15)
    for f, i in bal: x = -w / 2 + bay * (i + .5); balcony(x - bay * .46, x + bay * .46, f * fh + .18, solid=random.random() < .3, cs=not (shop and f == 1)); random.random() < .7 and laundry(x - bay * .4, x + bay * .4, -1.38, f * fh + 2.3)
    if shop:
        x0, x1 = -.78 - (w - 2.3) / 2, -.78 + (w - 2.3) / 2; [bx(u - .04, u + .04, .08, .2, .15, 2.9, FR) for u in (x0 + .04, (x0 * 2 + x1) / 3, (x0 + x1 * 2) / 3, x1 - .04)]; bx(x0, x1, .05, .2, .15, .75, sh); bx(x0, x1, 1.4, 1.5, .1, 2.9, WARM); bx(w / 2 - 1.5, w / 2 - .4, .12, .2, .15, 2.6, sh)
        [bx(x0 + .2, x1 - .2, .5, .95, .75 + k * .62, .8 + k * .62, WOOD) for k in range(3)]; CO = [P("g1", (.85, .25, .15)), P("g2", (.95, .7, .2)), P("g3", (.25, .5, .3)), P("g4", (.9, .88, .8))]; [bx(x0 + .3 + i * .24, x0 + .47 + i * .24, .55, .75, .8 + k * .62, 1.02 + k * .62 + random.random() * .12, random.choice(CO)) for k in range(3) for i in range(int((x1 - x0 - .6) / .24))]
        bx(x0 - .1, x1 + .1, -.12, .02, 2.98, 3.6, sh); txt(shop, (x0 + x1) / 2, -.13, 3.28, .42, P("letters", (.97, .92, .78)), .04); A = [P("awn_a", (.2, .42, .55)), P("awn_b", (.95, .92, .84))]; k = 9
        for i in range(k): prism(nm("aw"), [(0, 0), (-1.5, -.55), (-1.5, -.78), (-1.46, -.78), (-1.46, -.56), (0, -.05)], (x1 - x0) / k + .002, A[i % 2], (x0 + (x1 - x0) * (i + .5) / k, -.06, 2.95), rz=math.pi / 2)
    if stair:
        for k in range(12): bx(-w / 2 - 1.4, -w / 2, .3 + k * .3, .6 + k * .3, 0, .3 * (k + 1), st)
        bx(-w / 2 - 1.4, -w / 2, 3.9, 5.2, 0, 3.6, st); rod((-w / 2 - 1.36, .3, 1.1), (-w / 2 - 1.36, 3.9, 4.6), .03, IRON); [rod((-w / 2 - 1.36, .45 + k * .3, .3 * (k + 1)), (-w / 2 - 1.36, .45 + k * .3, .3 * (k + 1) + .85), .012, IRON, 5) for k in range(12)]
    bx(-w / 2, w / 2, t, d, 0, h - .1, st); bx(-w / 2 - .1, w / 2 + .1, -.16, .12, h - .35, h - .05, TR); roofkit(w, d, h)
    turned(lambda: sidewall(d, h, fl, st, sh), math.pi / 2, (w / 2, d / 2, 0)); stair or turned(lambda: sidewall(d, h, fl, st, sh), -math.pi / 2, (-w / 2, d / 2, 0)); turned(lambda: sidewall(w, h, fl, st, sh, True), math.pi, (0, d, 0))
def hall():
    """Beit Ha'am, finished in haste for the trial: four storeys of pale stone over a glass hall, a deep canopy, a barred and lit window on the fourth floor"""
    w, d, h = 34, 18, 15.4; t = .5; S1 = ST[1]; up = []
    for f in range(3):
        for i in range(10): up.append((-w / 2 + 2 + i * (w - 4) / 9, 5.4 + f * 3.3, 1.9, 1.9, "flat"))
    wall(-w / 2, w / 2, 4.4, h, t, S1, up, (0, t / 2, 0), glass=GLASS_); hh = lambda x, z: any(abs(x - q[0]) < 1.5 and q[1] - .5 < z < q[1] + 2.4 for q in up); courses(-w / 2, w / 2, 0, 4.6, h - .4, S1, hh)
    for k, q in enumerate(up):
        for a in (-1, 0, 1): bx(q[0] + a * .92 - .04, q[0] + a * .92 + .04, .1, .2, q[1], q[1] + 1.9, FR)
        for z in (0, 1.25, 1.9): bx(q[0] - .95, q[0] + .95, .1, .2, q[1] + z - .035, q[1] + z + .035, FR)
        bx(q[0] - 1.1, q[0] + 1.1, -.12, .08, q[1] - .18, q[1], TR)
        if k == 27: bx(q[0] - .95, q[0] + .95, .26, .3, q[1], q[1] + 1.9, P("lamp_lit", (1, .82, .42), .3)); [bx(q[0] - .85 + b * .21, q[0] - .8 + b * .21, -.05, .0, q[1] - .05, q[1] + 1.95, IRON) for b in range(9)]; [bx(q[0] - .95, q[0] + .95, -.05, 0, q[1] + z, q[1] + z + .05, IRON) for z in (.1, 1.7)]
        elif random.random() < .3: bx(q[0] - .92, q[0] + .92, .19, .21, q[1] + random.choice((.9, 1.3)), q[1] + 1.9, P("blind", (.93, .88, .76)))
    bx(-w / 2, w / 2, t, d, 4.4, h - .1, S1); bx(-w / 2 - .5, w / 2 + .5, -.6, d + .3, h, h + .5, CONC, .04); bx(-w / 2 - .5, w / 2 + .5, -.6, -.4, h + .5, h + 1.0, CONC)
    for i in range(11): u = -w / 2 + .35 + i * (w - .7) / 10; bx(u - .17, u + .17, -.32, .05, 4.4, h, TR)
    # the glass hall below, set back behind round columns
    bx(-w / 2, w / 2, 2.6, 2.7, .6, 4.3, GLASS_); [bx(-w / 2 + i * w / 24 - .04, -w / 2 + i * w / 24 + .04, 2.5, 2.7, .6, 4.3, FR) for i in range(25)]; [bx(-w / 2, w / 2, 2.5, 2.7, z - .05, z + .05, FR) for z in (.65, 2.9, 4.25)]; bx(-w / 2 + .3, w / 2 - .3, 6, 6.1, .6, 4.2, WARM); bx(-w / 2, w / 2, 2.4, d, 0, .6, CONC); bx(-w / 2, w / 2, 0, d, 4.25, 4.5, CONC)
    for i in range(8): cyl(-w / 2 + 1.2 + i * (w - 2.4) / 7, .6, .6, 4.3, .26, .26, TR, 18)
    for q in (-1, 1): bx(q * w / 2 - .25, q * w / 2 + .25, .0, d, 0, 4.4, S1)
    for k in range(4): bx(-w / 2 + k * .02, w / 2, -1.5 + k * .4, 2.6, k * .15, (k + 1) * .15, TR)
    bx(-7, 7, -5.0, .3, 4.0, 4.28, CONC, .04); [cyl(q * 6.3, -4.4, 0, 4.0, .13, .13, FR, 12) for q in (-1, 1)]; bx(-6.6, 6.6, -5.06, -4.98, 4.02, 4.26, FR)
    txt("BEIT HA’AM", -8.4, -.36, h - .35 - .1, .9, P("letters_d", (.25, .2, .15)), .1) if 0 else None; bx(-5.2, 5.2, -5.05, -4.95, 4.35, 5.25, TR, .02); txt("BEIT HA’AM", 0, -5.08, 4.8, .72, P("letters_d", (.22, .18, .14)), .06)
    for q in (-1, 1): [bx(q * 3.4 + a - .03, q * 3.4 + a + .03, 2.44, 2.5, .7, 2.9, P("brass", (.8, .6, .25), .3, .6)) for a in (-.12, .12)]
    bx(-6, 6, d * .5, d * .5 + 6, h + .5, h + 3.4, S1); [bx(u - .5, u + .5, d * .5 - .04, d * .5 + .02, h + 1.2, h + 2.6, GLASS_) for u in (-4, 0, 4)]
    for u in (-13.5, 13.5): rod((u, 1.5, h + .5), (u, 1.5, h + 6.5), .05, P("pole", (.9, .9, .88))); 
def bus():
    B = P("egged_b", (.08, .25, .55), .4); W_ = P("egged_w", (.94, .93, .88), .4); K = P("rub", (.03, .03, .035), .6); G = P("glass_car", (.1, .15, .2), .1); C = P("chrome", (.8, .82, .85), .25, .6); L, w = 9.6, 2.4
    for a, b, m in ((.45, 1.35, B), (1.35, 1.5, C), (1.5, 2.75, W_)): o = bx(-L / 2, L / 2, -w / 2, w / 2, a, b, m, .1 if m != C else .01)
    o = prism(nm("rf"), [(-w / 2, 2.7), (w / 2, 2.7), (w / 2 - .15, 2.95), (w / 2 - .5, 3.08), (-w / 2 + .5, 3.08), (-w / 2 + .15, 2.95)], L - .1, W_, (0, 0, 0), rz=math.pi / 2)
    for q in (-1, 1):
        for i in range(7): x = -3.6 + i * 1.15; bx(x - .5, x + .5, q * w / 2 - .02, q * w / 2 + .02, 1.62, 2.5, G); bx(x - .5, x + .5, q * (w / 2 + .015) - .012, q * (w / 2 + .015) + .012, 2.02, 2.06, C)
        for x in (-2.9, 2.6): o = cyl(0, 0, 0, .28, .48, .48, K, 22); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, q * (w / 2 - .02) + .14, .48); o = cyl(0, 0, 0, .02, .26, .26, C, 16); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, q * (w / 2 + .13) + .01, .48)
        txt("EGGED", .2, q * (w / 2 + .012), .95, .42, W_, .02, 0 if q < 0 else math.pi)
    for a, b in ((-1.05, -.06), (.06, 1.05)): bx(-L / 2 - .02, -L / 2 + .02, a, b, 1.6, 2.5, G)
    bx(-L / 2 - .03, -L / 2, -.7, .7, 2.6, 2.86, K); txt("12", -L / 2 - .04, 0, 2.73, .22, P("lamp_w", (1, .95, .7)), .01, -math.pi / 2); [((lambda o: (setattr(o, "rotation_euler", (0, -math.pi / 2, 0)), setattr(o, "location", (-L / 2 - .02, y, .9))))(cyl(0, 0, 0, .05, .16, .16, P("lamp_w", (1, .95, .7), .2), 16))) for y in (-.85, .85)]; bx(-L / 2 - .12, -L / 2, -w / 2, w / 2, .45, .6, C)
    for k in range(5): bx(-L / 2 - .025, -L / 2, -.5, .5, .72 + k * .1, .76 + k * .1, C)
def van():
    """the radio van: relays the trial, word for word, to every kitchen in the country"""
    C1 = P("van_c", (.92, .86, .68), .4); C2 = P("van_g", (.25, .42, .38), .4); K = P("rub", (.03, .03, .035), .6); G = P("glass_car", (.1, .15, .2), .1); C = P("chrome", (.8, .82, .85), .25, .6)
    o = prism(nm("b"), [(-2.1, .4), (-2.12, 1.15), (-1.75, 1.95), (-1.5, 2.05), (2.05, 2.05), (2.12, .4)], 1.74, C1, (0, 0, 0)); b = o.modifiers.new("b", "BEVEL"); b.width = .12; b.segments = 3; b.limit_method = "ANGLE"; bx(-2.1, 2.1, -.9, .9, .42, 1.05, C2, .04)
    for q in (-1, 1): bx(-1.6, -.95, q * .88 - .015, q * .88 + .015, 1.2, 1.78, G); txt("KOL ISRAEL", .55, q * .905, 1.45, .32, C2, .02, 0 if q < 0 else math.pi); [((lambda o: (setattr(o, "rotation_euler", (math.pi / 2, 0, 0)), setattr(o, "location", (x, q * .82 + .1, .34))))(cyl(0, 0, 0, .2, .34, .34, K, 18))) for x in (-1.35, 1.35)]
    prism(nm("ws"), [(-2.08, 1.24), (-1.76, 1.9), (-1.79, 1.92), (-2.13, 1.25)], 1.4, G, (0, 0, 0)); [ball(-2.12, y, .8, .13, P("lamp_w", (1, .95, .7), .2), 12) for y in (-.6, .6)]; bx(-2.2, -2.1, -.85, .85, .4, .52, C); rod((.9, .3, 2.0), (.9, .3, 5.2), .03, IRON); [rod((.9 - .5 + k * .02, .3 - .0, 4.2 + k * .35), (.9 + .5 - k * .02, .3, 4.2 + k * .35), .012, IRON, 5) for k in range(3)]; bx(-.6, .4, -.5, .5, 2.05, 2.25, IRON)
if N == "hall": hall()
elif N == "h1": house(8.4, 9, 3, ST[0], STEEL, bal=((1, 0), (1, 1), (2, 1)))
elif N == "h2": house(8.4, 9, 3, ST[1], STG, bal=((1, 1), (2, 0), (2, 2)), shop="MAKOLET")
elif N == "h3": house(6.6, 9, 2, ST[2], STEEL, arch=True, bal=((1, 0),), stair=True)
elif N == "h4": house(8.8, 9, 3, ST[0], STG, arch=True, bal=((1, 0), (1, 2), (2, 1)), shop="CAFE")
elif N == "h5": house(6.6, 8, 2, ST[1], STG, bal=((1, 1),))
elif N == "lane":   # an arch over a lane into Nachlaot
    s = ST[0]; wall(-2.6, 2.6, -.05, 5.2, .8, s, [(0, -.02, 2.6, 3.62, "round")], (0, .4, 0), trim=TR, tw=.22); courses(-2.6, 2.6, 0, .3, 5, s, lambda x, z: abs(x) < 1.9 and z < 4.1); bx(-2.7, 2.7, -.1, .9, 5.2, 5.4, TR); V = P("leaf_g", (.16, .42, .14), .9); B_ = P("bougain", (.82, .12, .42), .8); [ball(-2.2 + random.random() * 2.6, random.uniform(-.2, .6), 5.2 + random.random() * .5 - (random.random() * .9), random.uniform(.2, .38), random.choice((V, B_, B_)), 8) for _ in range(30)]
elif N == "bus": bus()
elif N == "van": van()
elif N == "barrier":
    WD = P("bar_w", (.94, .93, .88)); RD = P("bar_r", (.8, .14, .1)); [bx(-1.1 + i * .37, -1.1 + (i + 1) * .37, -.04, .04, .82, 1.0, RD if i % 2 else WD) for i in range(6)]; [rod((x, y, 0), (x, 0, 1.0), .035, WD, 6) for x in (-.95, .95) for y in (-.35, .35)]
elif N == "booth":   # the police checkpoint
    G_ = P("booth_g", (.24, .36, .28), .6); bx(-1, 1, -.9, .9, 0, 1.05, G_, .02); [bx(a - .06, a + .06, b - .06, b + .06, 1.05, 2.3, G_) for a in (-.94, .94) for b in (-.84, .84)]; bx(-.9, .9, -.86, -.84, 1.05, 2.3, GLASS_); bx(-1.25, 1.25, -1.2, 1.15, 2.3, 2.42, G_); bx(-.9, .9, -.95, -.9, .45, .85, TR); txt("PRESS", 0, -.96, .65, .28, P("letters_d", (.22, .18, .14)), .02)
elif N == "camera":   # a television camera on its tripod
    K = P("cam_g", (.34, .37, .4), .4, .3); [rod((0, 0, 1.25), (.5 * math.cos(a), .5 * math.sin(a), 0), .022, WOOD, 6) for a in (.5, 2.6, 4.7)]; bx(-.16, .16, -.35, .35, 1.3, 1.66, K, .02); o = cyl(0, 0, 0, .3, .1, .12, P("rub", (.03, .03, .035), .4), 16); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, -.35, 1.48); [((lambda o: (setattr(o, "rotation_euler", (0, math.pi / 2, 0)), setattr(o, "location", (-.05, y, 1.8))))(cyl(0, 0, 0, .1, .19, .19, K, 20))) for y in (-.12, .22)]
elif N == "stand":   # juice and sesame rings
    G_ = P("shutter_blue", (.16, .36, .5), .5); bx(-1.2, 1.2, -.45, .45, 0, 1.0, G_, .02); bx(-1.3, 1.3, -.55, .5, 1.0, 1.08, WOOD); [rod((a, b, 1.05), (a, b, 2.4), .03, WOOD, 6) for a in (-1.15, 1.15) for b in (-.4, .4)]; OR = P("orange", (.96, .5, .06), .6); [ball(-1.0 + (i % 7) * .14 + (i // 7) * .07, -.3 + (i // 7) % 3 * .14, 1.14 + (i // 21) * .11, .07, OR, 8) for i in range(35)]; BR = P("bagel", (.78, .5, .2), .8); [lathe(nm("bg"), [(.09, -.025), (.13, 0), (.09, .025), (.06, 0), (.09, -.025)], BR, (.35 + (i % 4) * .22, -.25 + (i // 4) * .24, 1.12), 12) for i in range(12)]; txt("MITZ", 0, -.47, .55, .42, P("letters", (.97, .92, .78)), .03)
    A = [P("awn_a", (.85, .42, .12)), P("awn_b", (.95, .92, .84))]; [prism(nm("aw"), [(-.7, 2.25), (.6, 2.55), (.6, 2.5), (-.7, 2.2)], .3, A[i % 2], (-1.35 + (i + .5) * .3, 0, 0), rz=math.pi / 2) for i in range(9)]
elif N == "tables":   # cafe tables under a parasol
    TP = P("tab", (.93, .9, .82)); cyl(0, 0, 0, .04, .28, .26, IRON, 14); cyl(0, 0, 0, .74, .03, .03, IRON, 8); cyl(0, 0, .74, .78, .42, .42, TP, 24); cyl(0, 0, .78, 2.35, .025, .025, WOOD, 8); A = [P("awn_a2", (.2, .42, .55)), P("awn_b", (.95, .92, .84))]
    for i in range(8): a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau; bm = bmesh.new(); V = [bm.verts.new(v) for v in ((0, 0, .45), (1.3 * math.cos(a), 1.3 * math.sin(a), 0), (1.3 * math.cos(b), 1.3 * math.sin(b), 0), (0, 0, .42))]; bm.faces.new(V[:3]); bm.faces.new((V[3], V[2], V[1])); mesh_from_bm(nm("um"), bm, A[i % 2], (0, 0, 2.2))
    for a in (.6, 2.7, 4.6): x, y = .85 * math.cos(a), .85 * math.sin(a); cyl(x, y, .42, .46, .2, .2, WOOD, 14); [rod((x + .16 * math.cos(b), y + .16 * math.sin(b), .42), (x + .2 * math.cos(b), y + .2 * math.sin(b), 0), .015, IRON, 5) for b in (0, 1.57, 3.14, 4.71)]; bx2 = x * 1.22, y * 1.22; rod((bx2[0] - .14 * math.sin(a), bx2[1] + .14 * math.cos(a), .8), (bx2[0] + .14 * math.sin(a), bx2[1] - .14 * math.cos(a), .8), .02, IRON, 6); [rod((x + .18 * math.cos(a) + q * .14 * math.sin(a), y + .18 * math.sin(a) - q * .14 * math.cos(a), .44), (bx2[0] + q * .14 * math.sin(a), bx2[1] - q * .14 * math.cos(a), .8), .014, IRON, 5) for q in (-1, 1)]
    [cyl(q * .15, .1 * q, .78, .86, .035, .045, P("cup", (.95, .93, .88)), 10) for q in (-1, 1)]
finish(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", f"_raw_je_{N}.glb"), 12)
