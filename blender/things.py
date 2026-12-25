"""What stands in the rooms (r_*) and what you can own, wear, carry, trade or be given (i_*). python3.11 blender/things.py NAME -> /tmp/pc/NAME.glb
Units are game units (a person is 1.45). Walls are 2 wide, 2.4 high, .3 thick, centred on whole numbers, so corners close by themselves. Front = -Y.
Materials bm_a (body), bm_t (trim), bm_r (roof) are swapped in the game for whatever the player has brought home; the others keep their colour."""
import sys, random, os
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
N = ARG; random.seed(N); PI = math.pi
A = M("bm_a", (.86, .8, .7)); T = M("bm_t", (.95, .91, .82)); RF = M("bm_r", (.72, .36, .22)); WD = M("wood", (.55, .36, .2)); DW = P("pdark", (.3, .19, .11), .7); IR = P("piron", (.1, .1, .11), .5, .5); BZ = P("pbronze", (.72, .46, .18), .35, .7); GD = P("pgold", (.93, .68, .22), .3, .7); CL = P("pclay", (.73, .36, .2), .75); WT = P("pwhite", (.95, .93, .88)); RD = P("pred", (.78, .16, .12)); BL = P("pblue", (.16, .36, .62)); YE = P("pyel", (.95, .74, .26)); GN = P("pgreen", (.2, .45, .24)); LIT = P("plit", (1, .8, .42), .3); WAT = P("pwater", (.2, .55, .68), .1); LF_ = P("pleaf", (.27, .5, .16), .8); LF2 = P("pleaf2", (.38, .6, .2), .8); PK = P("ppink", (.93, .42, .6)); EA = P("pearth", (.36, .23, .14), .95)
def ry(o, a, loc): o.rotation_euler = (PI / 2, 0, a); o.location = loc; return o
def leaf(o_c, r, n, m, sz=.16, sq=1.0, inner=.55):
    """a crown of real leaves; the shading follows the round of the crown, so it lights softly"""
    V = []; F = []; NN = []
    for _ in range(n):
        a = random.uniform(0, math.tau); u = random.uniform(-1, 1); k = r * (inner + (1 - inner) * random.random() ** .5); s = math.sqrt(1 - u * u); d = Vector((s * math.cos(a), s * math.sin(a), u)); c = Vector(o_c) + Vector((d.x * k, d.y * k, d.z * k * sq))
        t = d.cross(Vector((random.random() - .5, random.random() - .5, random.random() - .5))).normalized(); b = (d * .5 + t.cross(d) + Vector((0, 0, -.35))).normalized(); q = sz * random.uniform(.7, 1.25); i = len(V)
        V += [c - b * q, c + t * q * .42, c + b * q, c - t * q * .42]; F.append((i, i + 1, i + 2, i + 3)); NN += [(d + Vector((0, 0, .35))).normalized()] * 4
    me = bpy.data.meshes.new(nm("lf")); me.from_pydata(V, [], F); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(F)); ob = link(bpy.data.objects.new(nm("lf"), me)); LEAF.append((ob, NN)); return ob
LEAF = []
def dot(x, y, z, r, m, *_): return lathe(nm('do'), [(.001, -r), (r, 0), (.001, r)], m, (x, y, z), 5)
def frame_wall(holes, h=2.4, w=2.0, trim=True):
    wall(-w / 2, w / 2, 0, h, .3, A, holes, (0, 0, 0), trim=T, tw=.12)
    bx(-w / 2 - .004, w / 2 + .004, -.18, .18, 0, .16, T) if not any(q[1] < .1 for q in holes) else [bx(a, b, -.18, .18, 0, .16, T) for a, b in ((-w / 2, holes[0][0] - holes[0][2] / 2), (holes[0][0] + holes[0][2] / 2, w / 2))]
    bx(-w / 2 - .004, w / 2 + .004, -.19, .19, h - .16, h + .012, T)
def cup(x, y, z, m=WT): cyl(x, y, z, z + .09, .035, .045, m, 10)
def book(x, y, z, w, h, m, d=.2): bx(x, x + w, y, y + d, z, z + h, m)
def books(x0, x1, y, z, h=.26, d=.2):
    C = [RD, BL, GN, YE, DW, CL, WT]; x = x0
    while x < x1 - .05:
        w = random.uniform(.035, .075)
        if random.random() < .08: x += .1; continue
        book(x, y, z, min(w, x1 - x), h * random.uniform(.72, 1), random.choice(C), d * random.uniform(.8, 1)); x += w + .004
def legs(xs, ys, h, r=.035, m=WD): [cyl(x, y, 0, h, r * .8, r, m, 8) for x in xs for y in ys]
def column(h=2.4):
    bx(-.36, .36, -.36, .36, 0, .1, T, .02); lathe(nm("b"), [(.001, 0), (.33, 0), (.35, .05), (.3, .09), (.28, .12), (.3, .16), (.27, .2)], T, (0, 0, .1), 26); fluted_shaft(nm("s"), h - .62, .24, .2, 18, A, (0, 0, .28), 54, 6, .022, .01)
    lathe(nm("c"), [(.2, 0), (.22, .03), (.2, .06), (.22, .1), (.33, .2), (.33, .22), (.001, .22)], T, (0, 0, h - .36), 26); bx(-.36, .36, -.36, .36, h - .15, h, T, .015)
def tiles(w, d, zr, ze, hw, over=.22):
    """a pantiled gable, ridge along X: rows of half-round tiles down each slope"""
    L = math.hypot(hw + over, (zr - ze) * (hw + over) / hw); a = math.atan2(zr - ze, hw)
    for q in (-1, 1):
        o = bx(-w / 2, w / 2, -L / 2, L / 2, -.05, .03, RF); cz = zr - (zr - ze) * (hw + over) / hw / 2; o.rotation_euler = (-q * a, 0, 0); o.location = (0, q * (hw + over) / 2, cz)
        n = round(w / .25); rows = 5
        for i in range(n):
            for r in range(rows):
                P_ = [(.085 * math.cos(PI * k / 5), .085 * math.sin(PI * k / 5) * .9) for k in range(6)]; lt = L / rows; o = prism(nm("t"), P_, lt * 1.08, RF, (0, 0, 0)); u = -L / 2 + lt * (r + .5); x = -w / 2 + w / n * (i + .5)
                o.rotation_euler = (PI / 2 - q * a - .05 * q, 0, 0); c = Vector((0, 0, .03 + (.012 if r % 2 else 0))); dy, dz = q * (hw + over) * (r + .5) / rows, zr - (zr - ze) * (hw + over) / hw * (r + .5) / rows; o.location = (x, dy, dz + .03)
    o = cyl(0, 0, 0, w + .02, .09, .09, RF, 12); o.rotation_euler = (0, PI / 2, 0); o.location = (-w / 2 - .01, 0, zr + .03)
from mathutils import Matrix, Euler
PG = P("pglass", (.16, .24, .3), .15); STN = P("pstone", (.72, .68, .6), .9); PAP = P("ppaper", (.93, .88, .74), .9); LEA = P("pleather", (.45, .26, .14), .6); ORG = P("porange", (.9, .5, .16)); PUR = P("ppurple", (.45, .22, .5)); BK = P("pblack", (.05, .05, .055), .4); SKY = P("psky", (.5, .78, .92))
def L(n, pr, m, loc=(0, 0, 0), k=28): return lathe(nm(n), pr, m, loc, k)
def tilt(o, r, loc=(0, 0, 0)):
    """turn about the origin the coordinates were given in, then move"""
    R = Euler(r).to_matrix(); l = o.location.copy(); q = o.rotation_euler.to_matrix(); o.location = R @ l + Vector(loc); o.rotation_euler = (R @ q).to_euler(); return o
def jug(x, y, z, s=1, m=CL): L("jg", [(.001, 0), (.05 * s, 0), (.095 * s, .08 * s), (.09 * s, .16 * s), (.045 * s, .22 * s), (.06 * s, .27 * s), (.05 * s, .27 * s), (.035 * s, .22 * s)], m, (x, y, z), 18); rod((x + .05 * s, y, z + .25 * s), (x + .13 * s, y, z + .2 * s), .012 * s, m, 6); rod((x + .13 * s, y, z + .2 * s), (x + .09 * s, y, z + .1 * s), .012 * s, m, 6)
def scr(x, y, z, l=.3, r=.032, m=PAP, along="y"):
    d = (0, l / 2, 0) if along == "y" else (l / 2, 0, 0); rod(tuple(a - b for a, b in zip((x, y, z), d)), tuple(a + b for a, b in zip((x, y, z), d)), r, m, 10); e = tuple(b * 1.09 for b in d); rod(tuple(a - b for a, b in zip((x, y, z), e)), tuple(a + b for a, b in zip((x, y, z), e)), r * .45, DW, 8)
def chair(x, y, a, m=WD):
    n = len(bpy.data.objects); K0 = set(bpy.data.objects)
    cyl(0, 0, .42, .46, .2, .21, m, 20); [rod((c * .15, d * .15, .43), (c * .19, d * .19, 0), .017, m, 7) for c in (-1, 1) for d in (-1, 1)]; pts = [(-.18, .13, .44), (-.19, .2, .7), (-.12, .23, .88), (0, .24, .93), (.12, .23, .88), (.19, .2, .7), (.18, .13, .44)]; [rod(p, q, .016, m, 7) for p, q in zip(pts, pts[1:])]; [rod((k * .07, .16, .45), (k * .06, .235, .9), .009, m, 6) for k in (-1, 0, 1)]; cyl(0, 0, .12, .135, .001, .001, m, 6)
    c, s_ = math.cos(a), math.sin(a)
    for o in set(bpy.data.objects) - K0: l = o.location.copy(); r = o.rotation_euler.to_matrix(); from_ = Matrix.Rotation(a, 3, "Z"); o.location = from_ @ l + Vector((x, y, 0)); o.rotation_euler = (from_ @ r).to_euler()
if N == "r_counter":      # a bar with a stone top, jars sunk into it and cups set out
    bx(-1.3, 1.3, -.32, .32, 0, .92, A); bx(-1.38, 1.38, -.4, .4, .92, 1.0, STN, .02); bx(-1.34, 1.34, -.35, .35, 0, .12, T)
    [bx(-1.15 + k * .78, -.45 + k * .78, -.345, -.31, .24, .8, T, .01) for k in range(3)]; [L("dl", [(.13, 0), (.19, 0), (.19, .05), (.15, .06), (.13, .01)], CL, (-.95 + k * .5, .05, .99), 24) for k in range(3)]; [cyl(-.95 + k * .5, .05, .985, 1.0, .13, .13, (ORG, BK, RD)[k], 20) for k in range(3)]
    [cup(.5 + (k % 4) * .13, -.15 + (k // 4) * .14, 1.0, CL) for k in range(7)]; jug(1.12, .1, 1.0, 1.3)
elif N == "r_bar":        # a zinc counter with a rail, bottles and a tap
    bx(-1.3, 1.3, -.3, .3, .08, 1.0, WD); bx(-1.36, 1.36, -.38, .36, 1.0, 1.06, P("pzinc", (.7, .75, .78), .25, .8), .02); bx(-1.28, 1.28, -.26, .3, 0, .08, DW); [bx(-1.22 + k * .5, -.8 + k * .5, -.325, -.3, .22, .86, DW, .01) for k in range(5)]; rod((-1.3, -.42, .2), (1.3, -.42, .2), .022, GD, 8); [rod((x, -.42, .2), (x, -.3, .2), .015, GD, 6) for x in (-1.2, 0, 1.2)]
    for k in range(8): x = -1.15 + k * .17; m = (GN, DW, RD, YE)[k % 4]; L("bt", [(.001, 0), (.045, 0), (.047, .2), (.018, .27), (.018, .35), (.001, .35)], m, (x, .16, 1.06), 14); cyl(x, .16, 1.13, 1.2, .049, .049, PAP, 14)
    cyl(.55, .1, 1.06, 1.3, .03, .03, GD, 10); rod((.55, .1, 1.28), (.55, -.1, 1.28), .022, GD, 8); rod((.55, -.1, 1.29), (.55, -.1, 1.2), .016, GD, 8); [cyl(.8 + (k % 3) * .11, -.12 + (k // 3) * .12, 1.06, 1.17, .03, .036, SKY, 12) for k in range(6)]
elif N == "r_press":      # a wooden hand press: two cheeks, a screw with its bar, the platen, the bed with type, sheets drying
    [bx(q * .52 - .09, q * .52 + .09, -.12, .12, 0, 2.15, WD, .015) for q in (-1, 1)]; bx(-.66, .66, -.15, .15, 1.95, 2.2, WD, .02); bx(-.56, .56, -.13, .13, 1.42, 1.6, WD, .015); bx(-.62, .62, -.18, .18, 0, .14, DW); cyl(0, 0, 1.05, 1.95, .055, .055, IR, 16); [L("th", [(.056, 0), (.075, .02), (.056, .04)], IR, (0, 0, 1.62 + k * .05), 14) for k in range(6)]
    rod((0, 0, 1.3), (.75, -.4, 1.32), .022, IR, 8); rod((.62, -.33, 1.318), (.84, -.45, 1.322), .036, WD, 10); bx(-.3, .3, -.22, .22, .98, 1.06, IR, .01); bx(-.38, .38, -.95, .55, .78, .84, WD); [bx(q * .3 - .03, q * .3 + .03, -.92, .5, .72, .78, IR) for q in (-1, 1)]; [rod((q * .3, y, .74), (q * .3, y, 0), .035, WD, 8) for q in (-1, 1) for y in (-.86,)]
    bx(-.27, .27, -.8, -.3, .84, .885, IR, .006); [bx(-.24 + .06 * a, -.2 + .06 * a, -.77 + .055 * b_, -.735 + .055 * b_, .885, .892, BK) for a in range(8) for b_ in range(8)]; o = bx(-.27, .27, 0, .5, 0, .02, DW); tilt(o, (1.15, 0, 0), (0, -.3, .9)); o = bx(-.23, .23, .04, .46, .02, .026, PAP); tilt(o, (1.15, 0, 0), (0, -.3, .9))
    for q in (0, 1): ball(.62 + q * .02, .2 + q * .16, .14 + 0, .1, LEA, 14); rod((.62, .2 + q * .16, .2), (.62, .2 + q * .16, .4), .02, WD, 8)
elif N == "r_line":       # printed sheets on a string, hung high between two walls (4 long)
    rod((-2, 0, 2.3), (2, 0, 2.3), .01, DW, 6)
    for k in range(7): x = -1.7 + k * .56; o = bx(-.2, .2, -.004, .004, -.52, 0, PAP); tilt(o, (random.uniform(-.12, .12), 0, 0), (x, 0, 2.31)); [bx(x - .15, x + (.15 if j % 4 else .02), -.012, .012, 2.18 - j * .045, 2.192 - j * .045, BK) for j in range(8)]
elif N == "r_ladder":
    [rod((q * .24, 0, 0), (q * .2, .62, 2.75), .032, WD, 8) for q in (-1, 1)]; [rod((-.235 + k * .004, .62 * k / 10, .12 + k * .26), (.235 - k * .004, .62 * k / 10, .12 + k * .26), .02, WD, 7) for k in range(10)]
elif N == "r_scrolls":    # pigeonholes full of rolls, with tags
    bx(-1, 1, .02, .4, 0, .1, DW); bx(-1, 1, .36, .4, .1, 2.2, DW); bx(-1.05, 1.05, -.02, .42, 2.2, 2.3, WD, .015); [bx(-1 + i * .4 - .02, -1 + i * .4 + .02, .02, .4, .1, 2.2, WD) for i in range(6)]; [bx(-1, 1, .02, .4, .08 + j * .35, .12 + j * .35, WD) for j in range(7)]
    for i in range(5):
        for j in range(6):
            n = random.choice((0, 2, 3, 4, 4, 5)); x0 = -.8 + i * .4
            for k in range(n): row = 0 if k < 3 else 1; scr(x0 + (-.1 + (k % 3) * .1 if row == 0 else -.05 + (k - 3) * .1), .17 + random.uniform(-.02, .02), .16 + j * .35 + row * .085, .3, .043, random.choice((PAP, PAP, WT, YE)))
            if n > 2: o = bx(-.02, .02, -.003, .003, -.09, 0, RD); o.location = (x0, .0, .15 + j * .35)
elif N == "r_tall":       # shelves of bound books to the ceiling, 2 wide
    bx(-1, 1, .02, .36, 0, .14, DW); bx(-1, 1, .33, .36, .14, 3.0, DW); [bx(q * .97 - .03, q * .97 + .03, .02, .36, .14, 3.0, WD) for q in (-1, 0, 1)]; bx(-1.06, 1.06, -.02, .38, 3.0, 3.12, WD, .02); [(bx(-1, 1, .04, .34, .14 + j * .358, .17 + j * .358, WD), books(-.92, -.05, .08, .17 + j * .358, .29, .22), books(.05, .92, .08, .17 + j * .358, .29, .22)) for j in range(8)]
elif N == "r_jars":       # a shelf of pots, bowls, cloth and baskets
    [bx(q * .77 - .03, q * .77 + .03, -.18, .2, 0, 1.95, WD) for q in (-1, 1)]; bx(-.78, .78, .17, .2, 0, 1.95, DW); [bx(-.78, .78, -.18, .19, z, z + .04, WD) for z in (.06, .52, .98, 1.44, 1.93)]
    for j, z in enumerate((.1, .56, 1.02, 1.48)):
        x = -.62
        while x < .62:
            k = random.randrange(5); w = .24
            if k == 0: jug(x + .08, 0, z, 1.15, random.choice((CL, CL, BL, WT)))
            elif k == 1: [L("bo", [(.001, 0), (.05, 0), (.11, .06), (.1, .06), (.04, .012)], random.choice((CL, WT, GN)), (x + .1, 0, z + i * .035), 18) for i in range(3)]
            elif k == 2: [bx(x, x + .24, -.12, .12, z + i * .05, z + .046 + i * .05, random.choice((RD, BL, YE, WT, PUR)), .012) for i in range(random.randint(2, 4))]; w = .3
            elif k == 3: L("bk", [(.001, 0), (.1, 0), (.13, .12), (.135, .15), (.12, .15), (.09, .02)], WD, (x + .13, 0, z), 18); [ball(x + .13 + .06 * math.cos(a), .06 * math.sin(a), z + .15, .04, random.choice((ORG, RD, GN)), 8) for a in (0, 1.6, 3.1, 4.7)]; w = .32
            else: L("va", [(.001, 0), (.05, 0), (.1, .1), (.08, .2), (.04, .25), (.055, .29), (.03, .28)], random.choice((CL, ORG, BK)), (x + .09, 0, z), 18)
            x += w
elif N == "r_desk":       # a writing desk: drawers, lamp, ink, pages, an open book
    bx(-.85, .85, -.4, .4, .74, .8, WD, .012); [bx(q * .58 - .24, q * .58 + .24, -.36, .36, .06, .74, WD) for q in (-1, 1)]; [(bx(q * .58 - .2, q * .58 + .2, -.385, -.36, .12 + k * .2, .29 + k * .2, DW, .008), ball(q * .58, -.4, .205 + k * .2, .018, GD, 8)) for q in (-1, 1) for k in range(3)]
    o = bx(-.2, 0, -.13, .13, 0, .02, PAP); tilt(o, (0, .06, .1), (0, -.08, .81)); o = bx(0, .2, -.13, .13, 0, .02, PAP); tilt(o, (0, -.06, .1), (0, -.08, .81)); [tilt(bx(-.1, .1, -.14, .14, 0, .004, PAP), (0, 0, random.uniform(-.5, .5)), (-.5 + random.uniform(-.08, .08), -.05, .802 + k * .004)) for k in range(5)]
    cyl(.38, .12, .8, .87, .035, .03, BK, 12); rod((.38, .12, .84), (.46, .2, 1.1), .006, WT, 5); L("lm", [(.001, 0), (.09, 0), (.08, .03), (.02, .05), (.018, .3), (.001, .3)], GD, (.62, .16, .8), 18); L("ls", [(.15, .24), (.09, .42), (.085, .42), (.142, .24)], GN, (.62, .16, .8), 20); ball(.62, .16, 1.1, .04, LIT, 8); books(-.8, -.5, .12, .8, .24)
elif N == "r_armchair":
    bx(-.36, .36, -.36, .3, .16, .42, A, .06); bx(-.3, .3, -.38, .2, .4, .54, T, .06); o = bx(-.36, .36, -.09, .09, 0, .74, A, .08); tilt(o, (-.14, 0, 0), (0, .3, .4)); [bx(q * .4 - .08, q * .4 + .08, -.38, .3, .16, .66, A, .06) for q in (-1, 1)]; [cyl(x, y, 0, .17, .02, .03, DW, 8) for x in (-.36, .36) for y in (-.3, .28)]
elif N == "r_cafe":       # a round marble table on an iron foot, two bentwood chairs, cups
    cyl(0, 0, .7, .735, .36, .36, STN, 32); L("ft", [(.001, 0), (.22, 0), (.2, .03), (.05, .07), (.03, .12), (.03, .66), (.12, .7), (.001, .7)], IR, (0, 0, 0), 20); chair(-.62, .05, PI / 2 - .2, DW); chair(.6, .1, -PI / 2 + .3, DW)
    for x, y in ((-.14, -.08), (.15, .06)): cyl(x, y, .735, .745, .06, .06, WT, 16); cyl(x, y, .745, .8, .025, .036, WT, 14); cyl(x, y, .785, .795, .032, .032, DW, 12)
    cyl(.02, .18, .735, .76, .05, .055, PG, 14)
elif N == "r_stove":      # a tall tiled stove
    bx(-.5, .5, -.12, .5, 0, .16, IR); bx(-.46, .46, -.08, .48, .16, 1.25, WT, .02); bx(-.52, .52, -.14, .52, 1.25, 1.34, WT, .02); bx(-.36, .36, .0, .46, 1.34, 2.3, WT, .02); bx(-.42, .42, -.06, .5, 2.3, 2.4, WT, .02); bx(-.3, .3, .06, .4, 2.4, 2.52, WT, .03)
    for i in range(4):
        for j in range(4): x, z = -.345 + i * .23, .28 + j * .24; bx(x - .1, x + .1, -.092, -.078, z - .1, z + .1, WT, .006); (j or i in (0, 3)) and [dot(x + .05 * math.cos(a), -.093, z + .05 * math.sin(a), .017, BL) for a in frange(0, math.tau * .84, 5)]
    for i in range(3):
        for j in range(4): x, z = -.22 + i * .22, 1.47 + j * .22; bx(x - .095, x + .095, -.012, 0, z - .095, z + .095, WT, .006); [dot(x + .045 * math.cos(a), -.014, z + .045 * math.sin(a), .015, BL) for a in frange(0, math.tau * .84, 5)]
    bx(-.17, .17, -.11, -.08, .2, .44, IR, .01); bx(-.12, .12, -.115, -.105, .25, .39, LIT)
elif N == "r_clock":      # a long-case clock
    bx(-.26, .26, 0, .3, 0, .42, DW, .015); bx(-.19, .19, .03, .28, .42, 1.5, WD, .01); bx(-.13, .13, .015, .03, .55, 1.4, PG); bx(-.27, .27, -.01, .3, 1.5, 2.05, DW, .015); prism(nm("pe"), [(-.3, 0), (.3, 0), (.18, .12), (0, .2), (-.18, .12)], .3, DW, (0, .15, 2.05)); o = cyl(0, 0, 0, .02, .2, .2, WT, 28); tilt(o, (PI / 2, 0, 0), (0, -.01, 1.78))
    [dot(.165 * math.sin(k * PI / 6), -.035, 1.78 + .165 * math.cos(k * PI / 6), .011, BK) for k in range(12)]; rod((0, -.036, 1.78), (.08, -.036, 1.84), .008, BK, 5); rod((0, -.036, 1.78), (-.03, -.036, 1.92), .006, BK, 5); rod((0, .01, 1.4), (.03, .01, .8), .008, GD, 6); o = cyl(0, 0, 0, .02, .07, .07, GD, 18); tilt(o, (PI / 2, 0, 0), (.032, .015, .78))
elif N == "r_shrine":     # a household shrine: a little temple on a shelf, lamp, bowl, flowers
    bx(-.62, .62, 0, .42, 0, .8, A, .015); bx(-.7, .7, -.06, .44, .8, .9, T, .015); [(cyl(q * .42, .06, .9, 1.62, .05, .042, T, 16), bx(q * .42 - .07, q * .42 + .07, -.01, .13, 1.62, 1.68, T)) for q in (-1, 1)]; bx(-.5, .5, .3, .4, .9, 1.68, RD); bx(-.56, .56, -.03, .42, 1.68, 1.78, T, .01); prism(nm("pd"), [(-.58, 0), (.58, 0), (0, .3)], .42, T, (0, .2, 1.78)); L("fg", [(.001, 0), (.09, 0), (.07, .1), (.1, .3), (.05, .4), (.001, .42)], GD, (0, .18, .9), 16); ball(0, .18, 1.38, .06, GD, 12); [rod((q * .08, .18, 1.2), (q * .19, .1, 1.3), .02, GD, 6) for q in (-1, 1)]
    L("bw", [(.001, 0), (.06, 0), (.12, .06), (.11, .06), (.05, .015)], BZ, (.0, -.0, .9), 18); [(cyl(q * .28, .02, .9, .94, .05, .04, CL, 12), ball(q * .28, .02, .97, .022, LIT, 8)) for q in (-1, 1)]; [dot(random.uniform(-.6, -.42), random.uniform(-.02, .1), .93 + random.random() * .05, .035, random.choice((PK, YE, RD))) for _ in range(9)]
elif N == "r_loom":       # an upright loom with half a cloth on it
    [rod((q * .8, 0, 0), (q * .8, .3, 2.0), .045, WD, 10) for q in (-1, 1)]; rod((-.9, .3, 1.95), (.9, .3, 1.95), .05, WD, 10); [rod((-.66 + k * .055, .29, 1.93), (-.66 + k * .055, .03, .38), .005, PAP, 4) for k in range(25)]; [L("wt", [(.001, 0), (.035, .02), (.03, .08), (.001, .1)], CL, (-.66 + k * .11, .02, .28), 10) for k in range(13)]
    for j in range(16): z = 1.86 - j * .05; y = .28 * (z / 1.95) + .005; bx(-.68, .68, y - .012, y + .012, z - .025, z + .024, (RD, YE, BL, RD, WT)[(j // 2) % 5])
elif N == "r_wheel":      # a potter's wheel with a pot still wet, finished ones on a board
    cyl(0, 0, .6, .66, .32, .32, WD, 28); cyl(0, 0, .1, .6, .04, .04, IR, 10); cyl(0, 0, .06, .14, .42, .42, STN, 28); [rod((a, b_, 0), (a, b_, .56), .035, WD, 8) for a in (-.45, .45) for b_ in (-.4, .4)]; bx(-.5, .5, -.44, -.36, .5, .58, WD); bx(-.5, .5, .36, .44, .5, .58, WD); L("pt", [(.001, 0), (.1, 0), (.17, .1), (.18, .2), (.12, .3), (.1, .34), (.12, .38), (.105, .38), (.085, .33), (.1, .29), (.001, .04)], EA, (0, 0, .66), 30)
    bx(.7, 1.9, -.2, .2, .5, .55, WD); [rod((x, y, 0), (x, y, .5), .025, WD, 6) for x in (.8, 1.8) for y in (-.14, .14)]; [jug(.86 + k * .24, 0, .55, 1.1 + .25 * (k % 2), (CL, EA)[k % 2]) for k in range(5)]
elif N == "r_crates":
    def cr(x, y, z, w, a):
        K0 = set(bpy.data.objects); [bx(-w, w, q * w - .015, q * w + .015, .02 + k * w * .5, w * .44 + k * w * .5, WD) for q in (-1, 1) for k in range(4)]; [bx(q * w - .015, q * w + .015, -w, w, .02 + k * w * .5, w * .44 + k * w * .5, WD) for q in (-1, 1) for k in range(4)]; bx(-w, w, -w, w, w * 1.9, w * 2, WD); [bx(q * w - .05, q * w + .05, r * w - .03, r * w + .03, 0, w * 2, DW) for q in (-1, 1) for r in (-1, 1)]
        for o in set(bpy.data.objects) - K0: tilt(o, (0, 0, a), (x, y, z))
    cr(-.36, 0, 0, .34, .06); cr(.42, .04, 0, .32, -.12); cr(.0, .02, .69, .28, .3)
elif N == "r_sacks":
    [L("sk", [(.001, 0), (.2, .0), (.27, .1), (.26, .32), (.17, .46), (.07, .52), (.1, .6), (.001, .57)], PAP, p, 20) for p in ((-.32, 0, 0), (.28, .06, 0), (0, -.34, 0))]; [L("rp", [(.075, .5), (.09, .52), (.075, .54)], DW, p, 14) for p in ((-.32, 0, 0), (.28, .06, 0), (0, -.34, 0))]; tilt(L("sk", [(.001, 0), (.2, .0), (.27, .1), (.26, .32), (.17, .46), (.07, .52), (.1, .6), (.001, .57)], LEA, (0, 0, 0), 20), (1.4, 0, .5), (.1, .1, .62))
elif N == "r_herbs":      # drying herbs, garlic and pans on a rail; hang it on a wall (z = height)
    rod((-.8, -.12, 0), (.8, -.12, 0), .018, WD, 8); [rod((q * .75, 0, .05), (q * .75, -.12, 0), .014, IR, 6) for q in (-1, 1)]
    for k in range(4): x = -.66 + k * .24; leaf((x, -.12, -.2), .1, 70, (LF_, LF2)[k % 2], .06, 1.5); rod((x, -.12, 0), (x, -.12, -.12), .012, DW, 5)
    [ball(.36 + (k % 2) * .05, -.12, -.08 - k * .06, .035, WT, 8) for k in range(6)]; o = L("pn", [(.001, 0), (.13, 0), (.15, .05), (.14, .05), (.12, .012), (.001, .012)], P("pcopper", (.8, .42, .24), .3, .8), (0, 0, 0), 20); tilt(o, (PI / 2, 0, 0), (.62, -.08, -.34)); rod((.62, -.1, -.2), (.62, -.12, 0), .012, IR, 6)
elif N == "r_screen":     # a folding screen of paper and lacquer
    for k in range(4):
        K0 = set(bpy.data.objects); bx(-.3, .3, -.012, .012, .1, 1.75, PAP); [bx(q * .3 - .025, q * .3 + .025, -.025, .025, 0, 1.8, RD) for q in (-1, 1)]; [bx(-.3, .3, -.025, .025, z, z + .05, RD) for z in (.08, .6, 1.75)]; [rod((-.2 + random.random() * .4, -.016, .7), (-.2 + random.random() * .4, -.016, 1.3 + random.random() * .35), .008, GN, 5) for _ in range(3)]; [dot(random.uniform(-.2, .2), -.016, random.uniform(1.0, 1.6), .03, PK) for _ in range(7)]
        a = .35 * (1 if k % 2 else -1)
        for o in set(bpy.data.objects) - K0: R_ = Matrix.Rotation(a, 3, "Z"); l = o.location.copy(); r = o.rotation_euler.to_matrix(); o.location = R_ @ l + Vector((-.86 + k * .575, 0, 0)); o.rotation_euler = (R_ @ r).to_euler()
elif N == "r_tea":        # a low table with a tea set and four cushions
    bx(-.5, .5, -.36, .36, .26, .32, RD, .02); [bx(q * .42 - .04, q * .42 + .04, r * .3 - .04, r * .3 + .04, 0, .26, RD, .01) for q in (-1, 1) for r in (-1, 1)]; L("tp", [(.001, 0), (.06, 0), (.1, .06), (.08, .13), (.03, .15), (.02, .18), (.001, .18)], GN, (0, 0, .32), 20); rod((.08, 0, .39), (.17, 0, .46), .014, GN, 7); [cup(x, y, .32, WT) for x, y in ((-.25, -.12), (.25, -.14), (-.2, .15), (.22, .16))]
    [(L("cu", [(.001, 0), (.24, .0), (.27, .05), (.24, .1), (.001, .12)], m, (x, y, 0), 22)) for x, y, m in ((-.85, 0, BL), (.85, 0, YE), (0, -.68, RD), (0, .68, PUR))]
elif N == "r_frames":     # pictures for a wall: z = middle
    for x, z, w, h_, k in ((-.62, .05, .3, .38, 0), (.08, .12, .34, .26, 1), (.7, -.02, .22, .3, 2)):
        bx(x - w, x + w, -.05, 0, z - h_, z + h_, GD, .02); bx(x - w + .05, x + w - .05, -.056, -.045, z - h_ + .05, z + h_ - .05, SKY if k == 1 else DW)
        if k == 1: bx(x - w + .05, x + w - .05, -.06, -.05, z - h_ + .05, z - .02, GN); [prism(nm("hl"), [(-.14, 0), (.14, 0), (0, .16)], .006, BL, (x + d, -.06, z - .03)) for d in (-.1, .1)]
        else: o = cyl(0, 0, 0, .008, .09, .09, P("pskin", (.9, .7, .56)), 20); tilt(o, (PI / 2, 0, 0), (x, -.052, z + .06)); bx(x - .13, x + .13, -.062, -.052, z - h_ + .06, z - .04, (RD, BL)[k // 2], .02); o = cyl(0, 0, 0, .006, .1, .1, BK, 20); tilt(o, (PI / 2, 0, 0), (x, -.05, z + .1))
elif N == "r_wallmap":    # an old map on rollers
    bx(-.75, .75, -.02, -.005, -.5, .5, PAP); [tilt(cyl(0, 0, -.82, .82, .03, .03, DW, 10), (0, PI / 2, 0), (0, -.015, z)) for z in (-.5, .5)]
    for cx, cz, r, m in ((-.4, .12, .2, GN), (-.28, -.2, .14, YE), (.12, .1, .24, YE), (.34, .2, .17, GN), (.42, -.2, .14, ORG)): pr = [(r * random.uniform(.7, 1.1) * math.cos(a), r * random.uniform(.6, 1) * math.sin(a)) for a in frange(0, math.tau * .93, 14)]; prism(nm("ct"), pr, .006, m, (cx, -.022, cz))
    [rod((x, -.022, -.48), (x, -.022, .48), .002, BL, 4) for x in (-.5, -.25, 0, .25, .5)]
elif N == "r_boiler":     # pipes, a boiler, gauges
    o = cyl(0, 0, 0, 1.5, .4, .4, IR, 28); tilt(o, (0, 0, 0), (0, .1, .2)); L("bt", [(.4, 0), (.3, .16), (.001, .2)], IR, (0, .1, 1.7), 28); [L("bn", [(.402, z), (.42, z), (.42, z + .05), (.402, z + .05)], BZ, (0, .1, 0), 28) for z in (.4, 1.0, 1.6)]; bx(-.2, .2, -.36, -.26, .4, .75, DW, .02); bx(-.13, .13, -.37, -.35, .47, .68, LIT); [cyl(x, .1, 0, .22, .04, .04, IR, 8) for x in (-.3, .3)]
    rod((0, .1, 1.88), (0, .1, 2.6), .07, BZ, 12); rod((0, .1, 2.6), (1.3, .1, 2.6), .07, BZ, 12); rod((1.3, .1, 2.6), (1.3, .1, .3), .07, BZ, 12); [tilt(cyl(0, 0, 0, .04, .08, .08, WT, 18), (PI / 2, 0, 0), p) for p in ((-.16, -.27, 1.2), (.12, -.28, 1.3))]; L("vl", [(.1, -.015), (.12, 0), (.1, .015), (.08, 0), (.1, -.015)], RD, (0, 0, 0), 18); tilt(bpy.data.objects[-1], (0, 0, 0)); [tilt(o, (PI / 2, 0, 0), (1.3, 0, 1.3)) for o in bpy.data.objects if o.name.startswith("vl")]
elif N == "r_sofa":
    bx(-.95, .95, -.36, .3, .16, .4, A, .06); [bx(q * .44 - .42, q * .44 + .42, -.38, .2, .38, .54, T, .06) for q in (-1, 1)]; o = bx(-.95, .95, -.1, .1, 0, .62, A, .08); tilt(o, (-.15, 0, 0), (0, .28, .4)); [bx(q * .98 - .09, q * .98 + .09, -.38, .32, .16, .64, A, .07) for q in (-1, 1)]; [cyl(x, y, 0, .17, .02, .03, DW, 8) for x in (-.9, .9) for y in (-.3, .28)]; o = bx(-.18, .18, -.05, .05, -.18, .18, YE, .05); tilt(o, (-.3, .3, .2), (-.6, .06, .7)); o = bx(-.17, .17, -.05, .05, -.17, .17, BL, .05); tilt(o, (-.3, -.2, -.1), (.58, .06, .7))
elif N == "r_piano":
    bx(-.75, .75, 0, .5, .0, 1.25, DW, .015); bx(-.78, .78, -.02, .52, 1.25, 1.3, DW, .015); bx(-.75, .75, -.26, .02, .62, .7, DW, .01); bx(-.68, .68, -.24, -.02, .7, .72, WT); [bx(-.66 + k * .046, -.638 + k * .046, -.14, -.02, .72, .745, BK) for k in range(29) if k % 7 not in (2, 6)]; [bx(q * .7 - .04, q * .7 + .04, -.24, -.16, 0, .62, DW) for q in (-1, 1)]; o = bx(-.24, .24, -.01, .01, 0, .3, PAP); tilt(o, (-.2, 0, 0), (0, -.02, .86)); cyl(0, -.62, .46, .52, .2, .2, RD, 22); cyl(0, -.62, 0, .46, .03, .03, IR, 8); cyl(0, -.62, 0, .03, .18, .18, IR, 18); [cyl(q * .55, .2, 1.3, 1.42, .03, .03, WT, 10) for q in (-1, 1)]; [ball(q * .55, .2, 1.45, .02, LIT, 8) for q in (-1, 1)]
elif N == "r_radio":      # a small table with a wireless and a typewriter
    bx(-.6, .6, -.28, .28, .68, .73, WD, .01); [rod((x, y, 0), (x * .92, y * .92, .68), .025, WD, 8) for x in (-.52, .52) for y in (-.22, .22)]; prism(nm("rd"), [(-.2, 0), (.2, 0), (.2, .22), (.12, .34), (-.12, .34), (-.2, .22)], .2, DW, (-.32, .06, .73)); o = cyl(0, 0, 0, .01, .1, .1, YE, 22); tilt(o, (PI / 2, 0, 0), (-.32, -.04, .93)); [ball(-.42 + k * .1, -.05, .79, .016, GD, 8) for k in range(3)]
    bx(.1, .5, -.2, .16, .73, .8, BK, .015); bx(.12, .48, .0, .16, .8, .88, BK, .015); tilt(cyl(0, 0, -.22, .22, .03, .03, BK, 12), (0, PI / 2, 0), (.3, .06, .92)); o = bx(-.13, .13, -.003, .003, 0, .22, PAP); tilt(o, (-.2, 0, 0), (.3, .08, .92)); [cyl(.16 + i * .035 + j * .01, -.17 + j * .045, .8 + j * .012, .812 + j * .012, .013, .013, WT, 8) for i in range(8) for j in range(3)]
elif N == "r_records":    # bins of records with a player on top
    for q in (0, 1):
        x = -.5 + q * 1.0; bx(x - .46, x + .46, -.3, .3, 0, .5, WD); bx(x - .42, x + .42, -.26, .26, .5, .52, DW); [tilt(bx(-.17, .17, -.004, .004, 0, .34, random.choice((RD, BL, YE, GN, WT, PK, BK, ORG))), (.22, 0, 0), (x - .21 + s_ * .41, -.2 + k * .035, .42)) for s_ in (0, 1) for k in range(12)]
elif N == "r_pool":       # a square basin for a courtyard
    [bx(a, b_, c, d, 0, .2, T, .02) for a, b_, c, d in ((-1.2, 1.2, -1.2, -.95), (-1.2, 1.2, .95, 1.2), (-1.2, -.95, -.95, .95), (.95, 1.2, -.95, .95))]; bx(-.96, .96, -.96, .96, 0, .11, WAT); L("sp", [(.001, 0), (.2, 0), (.16, .05), (.05, .1), (.045, .34), (.16, .44), (.2, .5), (.17, .5), (.001, .42)], T, (0, 0, .06), 24); [(cyl(x, y, .112, .118, .1, .1, GN, 14), dot(x, y, .14, .035, PK)) for x, y in ((-.55, .5), (.6, -.4), (-.4, -.62))]
elif N == "r_beds":       # an iron bedstead
    [([rod((q * .48, y, 0), (q * .48, y, h_), .02, IR, 8) for q in (-1, 1)], rod((-.48, y, h_), (.48, y, h_), .02, IR, 8), [rod((-.36 + k * .18, y, .35), (-.36 + k * .18, y, h_), .01, IR, 6) for k in range(5)], [ball(q * .48, y, h_ + .02, .032, GD, 8) for q in (-1, 1)]) for y, h_ in ((-.95, .72), (.95, 1.05))]; bx(-.47, .47, -.93, .93, .3, .48, WT, .05); bx(-.49, .49, -.94, .4, .44, .52, BL, .035); bx(-.34, .34, .5, .86, .48, .6, WT, .05); [bx(-.49 + k * .245, -.43 + k * .245, -.945, .405, .5, .525, RD) for k in range(5)]
# ------------------------------------------------ things to own (origin = where the hand holds it, or the middle of the head for hats: radius 1 = the head)
elif N == "i_vase":       # black-figure amphora
    L("va", [(.001, 0), (.07, 0), (.075, .02), (.05, .04), (.12, .14), (.16, .26), (.13, .36), (.06, .41), (.05, .47), (.085, .52), (.07, .52), (.035, .46)], CL, (0, 0, 0), 32); [L("bd", [(r, z), (r + .004, z + .004), (r2 + .004, z2 - .004), (r2, z2)], BK, (0, 0, 0), 32) for r, z, r2, z2 in ((.056, .05, .098, .11), (.137, .35, .068, .405), (.156, .235, .161, .255))]; [([rod(p, q, .012, BK, 6) for p, q in zip(((s_ * .055, 0, .48), (s_ * .12, 0, .47), (s_ * .15, 0, .4)), ((s_ * .12, 0, .47), (s_ * .15, 0, .4), (s_ * .13, 0, .345)))]) for s_ in (-1, 1)]
    for a in (0, PI): [dot(.158 * math.sin(a + d) , -.158 * math.cos(a + d), z, r, BK) for d, z, r in ((0, .3, .022), (0, .265, .026), (.12, .2, .02), (-.12, .2, .02), (.18, .28, .014), (-.18, .29, .014))]
elif N == "i_scroll": scr(0, 0, 0, .34, .045, PAP, "x"); L("rb", [(.047, -.02), (.05, 0), (.047, .02)], RD, (0, 0, 0), 14); [tilt(o, (0, PI / 2, 0)) for o in bpy.data.objects if o.name.startswith("rb")]
elif N == "i_book": bx(-.13, .13, -.17, .17, 0, .06, RD, .01); bx(-.115, .135, -.16, .16, .008, .052, PAP); bx(-.08, .08, -.06, -.04, .06, .063, GD); bx(-.05, .05, .02, .035, .06, .063, GD)
elif N == "i_bread": L("br", [(.001, 0), (.15, 0), (.17, .04), (.12, .1), (.001, .12)], P("pcrust", (.78, .5, .22), .8), (0, 0, 0), 26); [tilt(bx(-.09, .09, -.006, .006, .08, .113, DW), (0, 0, k * PI / 4)) for k in range(4)]
elif N == "i_figs":       # a basket of fruit
    L("bs", [(.001, 0), (.11, 0), (.16, .1), (.17, .13), (.15, .13), (.1, .02), (.001, .02)], WD, (0, 0, 0), 22); [L("wv", [(r, z), (r + .01, z + .01), (r, z + .02)], DW, (0, 0, 0), 22) for r, z in ((.125, .03), (.143, .06), (.16, .1))]; [ball(.09 * math.cos(k * 1.1), .09 * math.sin(k * 1.1), .13 + .03 * (k % 2), .045, (PUR, PUR, GN, ORG)[k % 4], 10) for k in range(7)]; ball(0, 0, .18, .045, PUR, 10); pts = [(-.16, 0, .12), (-.12, 0, .26), (0, 0, .32), (.12, 0, .26), (.16, 0, .12)]; [rod(p, q, .01, WD, 6) for p, q in zip(pts, pts[1:])]
elif N == "i_astrolabe":
    o = cyl(0, 0, -.01, .01, .16, .16, GD, 36); L("r1", [(.13, -.016), (.16, -.016), (.16, .016), (.13, .016)], BZ, (0, 0, 0), 36); L("r2", [(.075, .011), (.09, .011), (.09, .018), (.075, .018)], BZ, (.02, .02, 0), 30); [rod((0, 0, .014), (.12 * math.cos(a), .12 * math.sin(a), .014), .005, BZ, 5) for a in frange(0, math.tau * .9, 9)]; rod((-.14, .02, .022), (.14, -.02, .022), .008, BZ, 6); L("rg", [(.02, -.005), (.03, 0), (.02, .005), (.015, 0), (.02, -.005)], GD, (0, .185, 0), 14)
elif N == "i_lantern": bx(-.08, .08, -.08, .08, 0, .03, IR); bx(-.055, .055, -.055, .055, .03, .2, LIT); [rod((x * .07, y * .07, .03), (x * .07, y * .07, .2), .009, IR, 6) for x in (-1, 1) for y in (-1, 1)]; prism4(0, 0, .2, .1, .09, IR); L("rg", [(.03, -.005), (.042, 0), (.03, .005), (.022, 0), (.03, -.005)], IR, (0, 0, 0), 14); [tilt(o, (PI / 2, 0, 0), (0, 0, .33)) for o in bpy.data.objects if o.name.startswith("rg")]
elif N == "i_teapot": L("tp", [(.001, 0), (.07, 0), (.13, .07), (.12, .14), (.05, .18), (.055, .19), (.02, .21), (.02, .23), (.001, .24)], GN, (0, 0, 0), 28); rod((.1, 0, .08), (.2, 0, .17), .018, GN, 9); pts = [(-.1, 0, .15), (-.18, 0, .15), (-.2, 0, .09), (-.12, 0, .06)]; [rod(p, q, .012, GN, 7) for p, q in zip(pts, pts[1:])]; [dot(.128 * math.cos(a), .128 * math.sin(a), .09, .02, WT) for a in frange(.6, 5.6, 8)]
elif N == "i_fan":
    for k in range(9): a = -.95 + k * .2375; o = bx(-.026, .026, -.002, .002, .06, .32, (RD, PAP)[k % 2]); tilt(o, (0, a, 0), (0, k * .001, 0)); o = bx(-.006, .006, -.004, .004, 0, .3, DW); tilt(o, (0, a, 0), (0, k * .001, 0))
elif N == "i_mask":       # a theatre mask
    L("ms", [(.001, .1), (.1, .08), (.15, .03), (.16, -.02), (.15, -.02), (.1, .06), (.001, .075)], WT, (0, 0, 0), 28); [ball(q * .06, .035, .085, .025, BK, 10) for q in (-1, 1)]; prism(nm("mo"), [(.07 * math.cos(a), .05 * math.sin(a)) for a in frange(PI, math.tau, 10)], .03, BK, (0, 0, 0)); [tilt(o, (0, 0, 0), (0, -.045, .08)) for o in bpy.data.objects if o.name.startswith("mo")]; [ball(.14 * math.cos(a), .14 * math.sin(a), .02, .035, ORG, 8) for a in frange(.4, PI - .4, 8)]; [tilt(o, (PI / 2, 0, 0)) for o in bpy.data.objects]
elif N == "i_brooch": o = cyl(0, 0, -.012, .012, .08, .08, GD, 26); L("r", [(.07, .012), (.085, .014), (.07, .02)], GD, (0, 0, 0), 26); ball(0, 0, .014, .035, RD, 14); [ball(.055 * math.cos(a), .055 * math.sin(a), .014, .012, BL, 8) for a in frange(0, 5.5, 8)]
elif N == "i_cloth": [bx(-.16, .16, -.12, .12, k * .045, .043 + k * .045, (BL, YE, RD, PUR)[k], .018) for k in range(4)]; bx(-.02, .02, -.125, .125, -.004, .185, WT, .004)
elif N == "i_paper":      # a folded newspaper
    bx(-.13, .13, -.17, .17, 0, .02, PAP, .006); bx(-.11, .11, .11, .145, .02, .0215, BK); [bx(-.11 + c * .115, -.005 + c * .115, .08 - k * .018, .087 - k * .018, .02, .021, BK) for c in (0, 1) for k in range(12)]
elif N == "i_record": o = bx(-.17, .17, -.17, .17, 0, .008, ORG); cyl(.06, 0, .001, .007, .16, .16, BK, 32); cyl(.06, 0, .007, .009, .05, .05, RD, 20); [bx(-.15, -.0, -.12 + k * .06, -.09 + k * .06, .008, .0095, (BL, YE, WT)[k % 3]) for k in range(4)]
elif N == "i_camera": bx(-.11, .11, -.04, .04, 0, .14, BK, .012); bx(-.04, .04, -.035, .035, .14, .18, P("psilver", (.75, .76, .78), .3, .8), .01); o = cyl(0, 0, 0, .07, .05, .045, P("psilver", (.75, .76, .78), .3, .8), 22); tilt(o, (PI / 2, 0, 0), (0, -.03, .07)); o = cyl(0, 0, 0, .01, .035, .035, PG, 20); tilt(o, (PI / 2, 0, 0), (0, -.1, .07)); cyl(.08, 0, .14, .16, .015, .015, RD, 10)
elif N == "i_umbrella":
    rod((0, 0, 0), (0, 0, .95), .012, DW, 8); C = [RD, WT]; [prism(nm("um"), [(0, 0), (.6 * math.cos(a0), .6 * math.sin(a0)), (.6 * math.cos(a1), .6 * math.sin(a1))], .008, C[k % 2], (0, 0, 0)) for k in range(0)]
    V = []; 
    for k in range(10):
        a0, a1 = k * math.tau / 10, (k + 1) * math.tau / 10; me = bpy.data.meshes.new(nm("um")); R = 6; vs = []; fs = []
        for j in range(R + 1):
            t = j / R; r = .62 * math.sin(t * 1.25) / math.sin(1.25); z = .98 - .3 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25)); vs += [(r * math.cos(a0), r * math.sin(a0), z), (r * math.cos((a0 + a1) / 2) * (1 - .06 * t), r * math.sin((a0 + a1) / 2) * (1 - .06 * t), z - .015 * t), (r * math.cos(a1), r * math.sin(a1), z)]
            if j: q = (j - 1) * 3; fs += [(q, q + 3, q + 4, q + 1), (q + 1, q + 4, q + 5, q + 2)]
        vs2 = [(x, y, z - .006) for x, y, z in vs]; n = len(vs); me.from_pydata(vs + vs2, [], fs + [tuple(n + i for i in reversed(f)) for f in fs]); me.materials.append(C[k % 2]); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); link(bpy.data.objects.new(nm("um"), me))
    cyl(0, 0, .97, 1.05, .012, .004, DW, 8); pts = [(0, 0, 0), (.0, 0, -.05), (.03, 0, -.09), (.07, 0, -.07)]; [rod(p, q, .014, DW, 7) for p, q in zip(pts, pts[1:])]
elif N == "i_purse": L("pu", [(.001, 0), (.08, .0), (.11, .06), (.08, .13), (.035, .16), (.06, .2), (.05, .2), (.025, .16)], LEA, (0, 0, 0), 20); L("st", [(.036, .15), (.046, .16), (.036, .17)], GD, (0, 0, 0), 14); [cyl(.13 + k * .02, -.03 * k, 0, .012, .025, .025, GD, 14) for k in range(3)]
elif N == "i_seeds": bx(-.09, .09, -.02, .02, 0, .22, PAP, .01); bx(-.07, .07, -.024, -.018, .06, .19, GN); [dot(.04 * math.cos(a), -.03, .13 + .04 * math.sin(a), .018, PK) for a in frange(0, 5.2, 6)]; dot(0, -.032, .13, .016, YE)
elif N == "i_stone": L("sn", [(.001, 0), (.12, .0), (.15, .06), (.1, .13), (.001, .15)], STN, (0, 0, 0), 9)
# hats: the head is a ball of radius 1 with its middle at the origin; the rim sits at z ~ .25
elif N == "h_cap":
    dome = [(1.09 * math.cos(a), .98 * math.sin(a) + .16) for a in frange(.06, PI / 2 - .01, 12)]; L("cp", [(1.04, .2)] + dome, RD, (0, .02, 0), 40); [rod((1.1 * math.cos(b0) * math.cos(a), 1.1 * math.cos(b0) * math.sin(a) + .02, .99 * math.sin(b0) + .16), (1.1 * math.cos(b1) * math.cos(a), 1.1 * math.cos(b1) * math.sin(a) + .02, .99 * math.sin(b1) + .16), .012, WT, 5) for a in frange(0, math.tau * 5 / 6, 6) for b0, b1 in zip(frange(.1, 1.5, 7), frange(.1, 1.5, 7)[1:])]; ball(0, .02, 1.15, .07, WT, 10)
    vs = []; fs = []; n = 14
    for i in range(n + 1):
        t = -1.0 + 2.0 * i / n
        for j in range(5): u = j / 4; r = 1.07 + u * .62 * math.cos(t * .95); vs.append((r * math.sin(t * .92), -r * math.cos(t * .92) + .02, .2 - .10 * u * u - .10 * (abs(t) ** 2) * u + .02))
    for i in range(n):
        for j in range(4): a = i * 5 + j; fs.append((a, a + 1, a + 6, a + 5))
    m = len(vs); vs += [(x, y, z - .05) for x, y, z in vs]; fs2 = fs + [tuple(m + q for q in reversed(f)) for f in fs]; rim = [i * 5 + 4 for i in range(n + 1)]; fs2 += [(a, m + a, m + b_, b_) for a, b_ in zip(rim, rim[1:])]; me = bpy.data.meshes.new("br"); me.from_pydata(vs, [], fs2); me.materials.append(RD); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); link(bpy.data.objects.new("br", me))
elif N == "h_straw":      # petasos: a wide traveller's hat
    L("st", [(1.06, .22), (1.05, .5), (.86, .86), (.5, 1.02), (.001, 1.06)], YE, (0, 0, 0), 44); L("br", [(1.04, .2), (1.4, .16), (1.85, .22), (1.86, .27), (1.4, .22), (1.05, .28)], YE, (0, 0, 0), 44); L("bn", [(1.075, .27), (1.08, .44), (1.04, .44)], RD, (0, 0, 0), 44)
elif N == "h_wreath":     # laurel
    for q in (-1, 1):
        for k in range(15):
            a = -PI / 2 + q * (.22 + k * .19); z = .36 + .09 * math.sin(k * .2); c = Vector((1.07 * math.cos(a), 1.07 * math.sin(a), z)); t = Vector((-math.sin(a) * q, math.cos(a) * q, 0)); rod(tuple(c), tuple(c - t * .2), .025, WD, 5)
            for s_ in (-1, 1):
                d = (-t * .8 + Vector((c.x, c.y, 0)).normalized() * .5 + Vector((0, 0, s_ * .55))).normalized(); w = d.cross(Vector((c.x, c.y, 0)).normalized()).normalized() * .085; e = c + d * .34; md = c + d * .16; o_ = Vector((c.x, c.y, 0)).normalized() * .035; me = bpy.data.meshes.new(nm("lv")); V = [c, md + w, e, md - w, md + o_]; me.from_pydata(V, [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); me.materials.append((LF_, LF2)[k % 2]); link(bpy.data.objects.new(nm("lv"), me))
elif N == "h_fez": L("fz", [(1.04, .3), (1.05, .34), (.8, 1.2), (.76, 1.24), (.001, 1.25)], RD, (0, 0, 0), 40); rod((0, 0, 1.25), (.5, .2, 1.27), .03, BK, 6); rod((.5, .2, 1.27), (.95, .36, .75), .03, BK, 6); L("ts", [(.001, 0), (.09, .0), (.05, .3), (.001, .34)], BK, (.97, .37, .48), 10)
elif N == "h_beanie": L("be", [(1.06, .1), (1.14, .12), (1.15, .38), (1.08, .4), (1.06, .62), (.84, .96), (.44, 1.16), (.001, 1.2)], BL, (0, 0, 0), 44); [rod((1.155 * math.cos(a), 1.155 * math.sin(a), .13), (1.155 * math.cos(a), 1.155 * math.sin(a), .37), .02, SKY, 5) for a in frange(0, math.tau * 35 / 36, 36)]; ball(0, 0, 1.28, .2, WT, 14)
elif N == "h_top": L("tp", [(1.03, .24), (1.0, .6), (1.04, 1.55), (1.0, 1.6), (.001, 1.6)], BK, (0, 0, 0), 44); L("br", [(1.0, .2), (1.45, .26), (1.52, .36), (1.49, .38), (1.42, .3), (1.02, .27)], BK, (0, 0, 0), 44); L("bn", [(1.035, .28), (1.02, .5), (.99, .5)], RD, (0, 0, 0), 44)
elif N == "h_flowers":
    A_ = [k / 30 * math.tau for k in range(31)]; [rod((1.06 * math.cos(p), 1.06 * math.sin(p), .36), (1.06 * math.cos(q), 1.06 * math.sin(q), .36), .035, GN, 6) for p, q in zip(A_, A_[1:])]
    for k in range(13): a = k / 13 * math.tau; c = (1.1 * math.cos(a), 1.1 * math.sin(a), .37); m = (PK, YE, WT, RD, PUR)[k % 5]; [ball(c[0] - math.sin(a) * .085 * math.cos(b_), c[1] + math.cos(a) * .085 * math.cos(b_), c[2] + .085 * math.sin(b_), .062, m, 8) for b_ in frange(0, 5.03, 5)]; ball(c[0] * 1.05, c[1] * 1.05, c[2], .05, (YE, ORG)[k % 5 == 1], 8)
# ------------------------------------------------ the present, and the jar
elif N == "g_box": bx(-.4, .4, -.4, .4, 0, .56, RD, .02); [bx(a, b_, c, d, 0, .565, GD) for a, b_, c, d in ((-.07, .07, -.406, .406), (-.406, .406, -.07, .07))]; bx(-.36, .36, -.36, .36, .5, .562, DW)
elif N == "g_lid":        # hinge at the back edge
    bx(-.44, .44, -.88, 0, 0, .16, RD, .025); bx(-.07, .07, -.888, .008, .0, .166, GD); bx(-.448, .448, -.51, -.37, 0, .166, GD)
    for q in (-1, 1): pts = [(0, -.44, .17), (q * .14, -.44, .34), (q * .3, -.44, .34), (q * .3, -.44, .22), (0, -.44, .18)]; [bx(0, 0, 0, 0, 0, 0, GD) for _ in range(0)]; [rod(p, r_, .045, GD, 10) for p, r_ in zip(pts, pts[1:])]; [ball(*p, .045, GD, 10) for p in pts[1:4]]; rod((0, -.44, .18), (q * .22, -.7, .18), .04, GD, 8)
    ball(0, -.44, .2, .075, GD, 14)
elif N == "g_jar":        # a pithos: Pandora's was a jar, not a box
    L("pi", [(.001, 0), (.16, 0), (.18, .04), (.34, .3), (.42, .62), (.38, .92), (.26, 1.08), (.24, 1.14), (.31, 1.2), (.3, 1.24), (.22, 1.22), (.2, 1.12)], CL, (0, 0, 0), 44); [L("bd", [(r, z), (r + .02, z + .025), (r2, z2)], m, (0, 0, 0), 44) for r, z, r2, z2, m in ((.262, .18, .29, .22, BK), (.412, .55, .424, .6, BK), (.424, .66, .415, .71, BK), (.352, .96, .325, .995, BK))]
    for k in range(18): a = k / 18 * math.tau; r = .425; [rod((r * math.cos(a + d0), r * math.sin(a + d0), z0), (r * math.cos(a + d1), r * math.sin(a + d1), z1), .009, BK, 5) for d0, z0, d1, z1 in ((0, .605, .1, .605), (.1, .605, .1, .655), (.1, .655, .22, .655), (.22, .655, .22, .61))]
    for k in range(8): a = k / 8 * math.tau; r0, r1 = .33, .39; [dot(.402 * math.cos(a + d), .402 * math.sin(a + d), .84 + h_, s_, BK) for d, h_, s_ in ((0, .06, .03), (0, 0, .042), (-.09, -.05, .02), (.09, -.05, .02), (.12, .02, .016), (-.12, .02, .016))]
    for q in (-1, 1): pts = [(q * .3, 0, 1.02), (q * .48, 0, 1.02), (q * .53, 0, .86), (q * .4, 0, .78)]; [rod(p, r_, .035, CL, 9) for p, r_ in zip(pts, pts[1:])]
elif N == "g_jarlid": L("jl", [(.001, .0), (.25, 0), (.33, .03), (.31, .07), (.12, .11), (.05, .13), (.05, .17), (.08, .21), (.05, .25), (.001, .26)], CL, (0, 0, 0), 36); L("bd", [(.2, .092), (.215, .1), (.23, .086)], BK, (0, 0, 0), 36)
elif N == "g_letter": bx(-.15, .15, -.1, .1, 0, .012, PAP, .003); [rod((q * .15, .1, .012), (0, -.01, .013), .003, DW, 4) for q in (-1, 1)]; cyl(0, -.01, .014, .024, .03, .028, RD, 16)
# ------------------------------------------------ the folded crane that shows the way: red paper with gold, white inside. The wing hinges at x = 0
elif N in ("g_crane", "g_wing"):
    WP = P("ppaper", (.96, .92, .82), .8); RP = P("pred", (.80, .09, .05), .6)
    def paper(F, th=.007, top=RP, un=WP):
        for f in F:
            v = [Vector(p) for p in f]; n = (v[1] - v[0]).cross(v[2] - v[0]).normalized()
            for off, m, order in ((n * th, top, 1), (n * -th, un, -1)):
                me = bpy.data.meshes.new(nm("fold")); me.from_pydata([tuple(p + off) for p in v][::order], [], [tuple(range(len(v)))]); me.materials.append(m); link(bpy.data.objects.new(nm("fold"), me))
    if N == "g_crane":
        for q in (-1, 1):
            S = lambda *t: [(q * x, y, z) for x, y, z in (t if q > 0 else t[::-1])]
            paper([S((.0, -.2, .05), (.075, 0, .03), (0, 0, -.17)), S((.075, 0, .03), (0, .2, .05), (0, 0, -.17)), S((0, -.2, .05), (0, 0, .13), (.075, 0, .03)), S((.075, 0, .03), (0, 0, .13), (0, .2, .05))])
            paper([S((0, -.1, -.08), (.045, -.13, .03), (0, -.44, .33)), S((.045, -.13, .03), (0, -.16, .08), (0, -.44, .33))])          # neck
            paper([S((0, -.40, .285), (.024, -.42, .30), (0, -.60, .21)), S((.024, -.42, .30), (0, -.44, .335), (0, -.60, .21))], top=GD)   # the head, bent down
            paper([S((0, .1, -.08), (0, .56, .36), (.045, .13, .03)), S((.045, .13, .03), (0, .56, .36), (0, .16, .08))])                  # tail
    else:
        R0, R1, R2 = (.0, -.21, .0), (0, 0, .035), (0, .21, 0); A0, A1, A2 = (.36, -.17, .035), (.38, .01, .075), (.36, .17, .03); B0, TP, B2 = (.62, -.07, .03), (.86, .1, -.03), (.60, .13, .03)
        paper([(R0, A0, A1, R1), (R1, A1, A2, R2), (A0, B0, A1), (A1, B0, TP), (A1, TP, B2), (A1, B2, A2)])
        for x, y, z, r in ((.12, -.09, .034, .036), (.25, -.07, .056, .028), (.2, .1, .046, .036), (.34, .1, .058, .026), (.48, .01, .068, .032), (.62, .04, .042, .022)):
            for k in range(6): t = k / 6 * math.tau; cyl(x + math.cos(t) * r, y + math.sin(t) * r, z, z + .012, r * .42, r * .42, GD, 7)
            cyl(x, y, z, z + .014, r * .4, r * .4, WP, 7)
else: raise SystemExit("unknown " + N)
os.makedirs("/tmp/pc", exist_ok=True); finish(f"/tmp/pc/{N}.glb", 10)
