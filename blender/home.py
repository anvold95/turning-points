"""The school you build, in four stages each. Real things as models, in metres, front faces -Y.
 h1 a Roman leather tent (papilio, 10 x 10 Roman feet, as on Trajan's column)   h2 a one-room mud-brick house with a vine
 h3 a courtyard house with a two-column prostas (Olynthus / Priene type)        h4 two storeys, a columned porch, a gallery
 l1 a lean-to with a chest of books   l2 a book cupboard (armarium) with its own roof   l3 a reading room, one bay of the library of Celsus at Ephesus
 l4 the Tower of the Winds in Athens (octagon, 3.2 m a side, about 12.5 m high), used as a library
 t1 rugs and stones under a tree   t2 benches under sailcloth   t3 a stoa of six Doric columns   t4 an odeion: seven rows in a half circle, a stage wall
   V=h1 python3.11 blender/home.py -> m/_raw_home_h1.glb"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__)); V = os.environ.get("V", "h1")
_src = open(os.path.join(os.path.dirname(__file__), "greek_house.py")).read(); os.environ["V"] = "a"; exec(_src[:_src.index('if V == "a":')])   # block(), roof(), door(), window(), materials
V = os.environ["HV"] if "HV" in os.environ else "h1"; from _kit import *; random.seed(sum(map(ord, V)))
MARB = M("marble", (.95, .93, .88), .6); CANV = M("canvas", (.90, .82, .66), .95); LEA = M("leather", (.62, .43, .27), .85); RED = M("paint_red", (.66, .17, .12), .8); BLUE = M("paint_blue", (.13, .30, .62), .8); IRON_ = M("iron", (.16, .16, .17), .5); GREEN = M("plant_vine", (.25, .42, .16), .9); PAP = M("paper", (.93, .87, .72), .9); CLAY = M("clay", (.72, .42, .24), .85); GOLD = M("bronze", (.72, .52, .22), .4); EARTH = M("earth_wall", (.62, .46, .30), .95)
def cloth(name, f, nu, nv, mat, th=.02):
    bm = bmesh.new(); V_ = [[bm.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv): bm.faces.new((V_[i][j], V_[i + 1][j], V_[i + 1][j + 1], V_[i][j + 1]))
    o = mesh_from_bm(name, bm, mat); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = th
    for p in o.data.polygons: p.use_smooth = True
    return o
def rod(a, b, r, mat, seg=8, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length); o = mesh_from_bm(nm("rod"), bm, mat, (a + b) / 2); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o
def scroll(x, y, z, L=.32, r=.035, ax="y", m=PAP):
    o = rod((x, y - L / 2, z) if ax == "y" else (x - L / 2, y, z), (x, y + L / 2, z) if ax == "y" else (x + L / 2, y, z), r, m, 8); return o
def shelf(x0, x1, y, z0, z1, rows, d=.36):
    """a cupboard of pigeon-holes with rolled books, their ends towards you"""
    bx(x0, x1, y, y + .05, z0, z1, WOOD); [bx(x - .03, x + .03, y - d, y, z0, z1, WOOD, .008) for x in frange(x0, x1, max(2, round((x1 - x0) / .62) + 1))]
    for k in range(rows + 1): z = z0 + (z1 - z0) * k / rows; bx(x0 - .03, x1 + .03, y - d, y, z - .025, z + .025, WOOD, .008)
    for k in range(rows):
        z = z0 + (z1 - z0) * k / rows + .025; x = x0 + .09
        while x < x1 - .07:
            for q in range(random.randint(1, 3)):
                if random.random() < .86: scroll(x + (q % 2) * .035, y - d * .5 - random.uniform(0, .05), z + .04 + q * .068, .30, .034)
            x += random.uniform(.075, .12)
def amph(x, y, z=0, s=1.): lathe(nm("am"), [(.03 * s, 0), (.07 * s, .06 * s), (.17 * s, .3 * s), (.185 * s, .42 * s), (.13 * s, .56 * s), (.06 * s, .62 * s), (.06 * s, .72 * s), (.085 * s, .75 * s), (.0, .75 * s)], CLAY, (x, y, z), seg=14)
def vine(x0, x1, y0, y1, z, n):
    for k in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=random.uniform(.16, .3)); [setattr(v, "co", v.co * random.uniform(.75, 1.2)) for v in bm.verts]; mesh_from_bm(nm("vin"), bm, GREEN, (x, y, z + random.uniform(-.12, .1)))
def doric(x, y, z, h, r=.27, m=MARB):
    fluted_shaft(nm("sh"), h - .36, r, r * .8, 16, m, (x, y, z), seg=48, rings=4, depth=.035); lathe(nm("ec"), [(r * .8, 0), (r * 1.18, .16), (r * 1.22, .2), (0, .2)], m, (x, y, z + h - .36), seg=24); bx(x - r * 1.28, x + r * 1.28, y - r * 1.28, y + r * 1.28, z + h - .16, z + h, m, .01)
def ionic(x, y, z, h, r=.17, m=MARB):
    lathe(nm("ib"), [(r * 1.6, 0), (r * 1.6, .07), (r * 1.3, .12), (r * 1.45, .18), (r * 1.05, .22), (0, .22)], m, (x, y, z), seg=24); fluted_shaft(nm("is"), h - .5, r, r * .85, 20, m, (x, y, z + .22), seg=60, rings=2, depth=.03)
    lathe(nm("ie"), [(r * .85, 0), (r * 1.1, .05), (r * 1.1, .1), (0, .1)], m, (x, y, z + h - .28), seg=20)
    for s in (-1, 1): rod((x + s * r * 1.15, y - r * 1.05, z + h - .15), (x + s * r * 1.15, y + r * 1.05, z + h - .15), .085, m, 14)
    bx(x - r * 1.45, x + r * 1.45, y - r * 1.2, y + r * 1.2, z + h - .1, z + h, m, .01)
def steps(x0, x1, y0, y1, n, m=STONE, t=.32, r=.17):
    for k in range(n): bx(x0 - (n - 1 - k) * t, x1 + (n - 1 - k) * t, y0 - (n - 1 - k) * t, y1 + (n - 1 - k) * t, k * r, (k + 1) * r, m, .012)
def entab(x0, x1, y, z, sgn=-1, m=MARB, unit=.62):
    """architrave, a frieze of triglyphs between painted metopes, cornice"""
    bx(x0, x1, y - .27, y + .27, z, z + .38, m, .01); bx(x0, x1, y - .29, y + .29, z + .38, z + .43, m); bx(x0, x1, y - .25, y + .25, z + .43, z + .85, m); n = round((x1 - x0) / unit)
    for k in range(n + 1):
        x = x0 + .13 + (x1 - x0 - .26) * k / n
        for q in (-1, 0, 1): bx(x + q * .085 - .035, x + q * .085 + .035, y + sgn * .25 - .03, y + sgn * .25 + .03, z + .45, z + .83, BLUE, .008)
        if k < n: bx(x + .15, x + (x1 - x0 - .26) / n - .15, y + sgn * .245 - .012, y + sgn * .245 + .012, z + .47, z + .81, RED if k % 2 else m)
    bx(x0 - .1, x1 + .1, y - .45, y + .3, z + .85, z + .99, m, .012)
B0 = block
if V == "h1":
    W, L, H, E = 3.2, 3.4, 2.05, .55      # width, depth, ridge, eaves
    def side(s): return lambda u, v: (s * (W / 2) * v + 0, -L / 2 + L * u, H - (H - E) * v - .13 * math.sin(math.pi * v) * (1 + .35 * math.sin(math.pi * 4 * u) ** 2) + .02 * math.sin(u * 40) * v)
    for s in (-1, 1):
        cloth(f"roof{s}", side(s), 24, 10, LEA); cloth(f"wall{s}", lambda u, v, s=s: (s * (W / 2 + .06 * math.sin(math.pi * v) + .1 * v), -L / 2 + L * u, E * (1 - v) + .02 * math.sin(u * 30)), 24, 4, LEA)
        for k in range(5):      # seams where the hides are sewn, and a guy rope with its peg at each
            y = -L / 2 + L * k / 4; f = side(s)
            for a, b in zip(frange(0, 1, 8), frange(0, 1, 8)[1:]): p, q = f(k / 4, a), f(k / 4, b); rod((p[0], p[1], p[2] + .02), (q[0], q[1], q[2] + .02), .016, WOOD, 5)
            rod((s * W / 2, y, E), (s * (W / 2 + .75), y * 1.12, .06), .012, PAP, 5); rod((s * (W / 2 + .72), y * 1.12, .16), (s * (W / 2 + .82), y * 1.12, -.1), .028, WOOD, 6)
    for y in (-L / 2 + .05, L / 2 - .05): rod((0, y, 0), (0, y, H + .16), .05, WOOD, 10); lathe(nm("kn"), [(.03, 0), (.07, .04), (.05, .1), (0, .12)], GOLD, (0, y, H + .14), seg=12)
    rod((0, -L / 2, H - .02), (0, L / 2, H - .02), .045, WOOD, 10)
    for s in (-1, 1):  # front flaps, tied back like curtains; the back is closed
        cloth(f"flap{s}", lambda u, v, s=s: (s * (.34 + (W / 2 - .34) * u) - s * .16 * math.sin(math.pi * v) * (1 - u), -L / 2 - .02 - .07 * math.sin(u * 14) * (1 - u), (H - (H - E) * (.34 + (W / 2 - .34) * u) / (W / 2)) * (1 - v)), 12, 8, CANV)
        cloth(f"back{s}", lambda u, v, s=s: (s * W / 2 * u, L / 2, (H - (H - E) * u) * (1 - v)), 8, 6, CANV)
    bx(-1.3, -.35, -.6, 1.4, .16, .34, WOOD, .02); cloth("blanket", lambda u, v: (-1.36 + 1.07 * u, -.65 + 2.1 * v, .37 + .025 * math.sin(u * 9 + v * 7)), 10, 14, RED, .05); rod((-1.2, 1.2, .48), (-.45, 1.2, .48), .11, CANV, 14)
    bx(.45, 1.25, .5, 1.05, 0, .42, WOOD, .03); [bx(.43, 1.27, .5 + q, .56 + q, .0, .45, IRON_, .005) for q in (.08, .4)]; [scroll(.6 + k * .12, .78, .47, .34) for k in range(5)]
    cloth("rug", lambda u, v: (-.9 + 1.8 * u, -2.9 + 1.15 * v, .025 + .008 * math.sin(u * 20)), 12, 8, RED, .02); [bx(-.9 + .1 + k * .4, -.9 + .2 + k * .4, -2.88, -1.77, .035, .045, CANV) for k in range(5)]
    for k in range(9): a = k * math.tau / 9; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.15); [setattr(v, "co", Vector((v.co.x * random.uniform(.9, 1.2), v.co.y, v.co.z * .7))) for v in bm.verts]; mesh_from_bm(nm("st"), bm, STONE, (2.2 + math.cos(a) * .48, -2.4 + math.sin(a) * .48, .07))
    for k in range(5): a = k * 1.26; rod((2.2 + math.cos(a) * .3, -2.4 + math.sin(a) * .3, .06), (2.2 - math.cos(a) * .05, -2.4 - math.sin(a) * .05, .3), .045, WOOD, 7)
    amph(-2.0, -1.9); amph(-1.75, -2.25, 0, .8)
elif V == "h2":
    W, D = 5.2, 4.4; block(-W / 2, W / 2, -D / 2 + .5, D / 2 + .5, 3.0, "m"); roof(-W / 2, W / 2, -D / 2 + .5, D / 2 + .5, 3.0, .28, True, "r"); y = -D / 2 + .48; door(-1.1, y); window(1.35, y, 2.0, w=.7, h=.75); window(W / 2 + .02, .9, 2.0, "x")
    for x in (-2.35, 0, 2.35): rod((x, y - 1.7, 0), (x, y - 1.7, 2.35), .07, WOOD, 9); rod((x, y - 1.85, 2.4), (x, y, 2.55), .055, WOOD, 8)
    for k in range(5): yy = y - 1.75 + k * .4; rod((-2.6, yy, 2.45 + k * .025), (2.6, yy, 2.45 + k * .025), .035, WOOD, 7)
    vine(-2.4, 2.4, y - 1.6, y - .1, 2.6, 34); rod((-2.4, y - 1.8, 0), (-2.2, y - 1.6, 2.4), .05, WOOD, 7, .03)
    bx(.5, 2.4, y - .55, y - .1, .36, .46, WOOD, .02); [bx(q - .05, q + .05, y - .5, y - .15, 0, .36, WOOD, .01) for q in (.65, 2.25)]; amph(-2.3, y - .4); amph(-2.0, y - .75, 0, .8); bx(-1.75, -.45, y - 1.3, y - .5, .0, .035, RED)
elif V == "h3":
    block(-3.6, 3.6, .9, 3.4, 3.2, "back"); roof(-3.6, 3.6, .9, 3.4, 3.2, .28, True, "rb"); block(-3.6, -1.5, -2.8, .9, 2.9, "side"); roof(-3.6, -1.5, -2.8, .8, 2.9, .28, False, "rs")
    # the prostas: two columns in front of the main room, a beam and a lean-to of tiles
    steps(-1.3, 3.5, -.5, .85, 1); doric(.1, -.35, .17, 2.45, .2); doric(2.1, -.35, .17, 2.45, .2); bx(-1.5, 3.6, -.55, -.15, 2.62, 2.9, WOOD, .02); o = box("lean", 5.3, 1.9, .09, (1.05, .1, 3.02), TILE); o.rotation_euler = (.2, 0, 0)
    for k in range(13): c = box(nm("lc"), .12, 1.9, .1, (-1.45 + k * .42, .1, 3.1), TILE, bevel=.04); c.rotation_euler = (.2, 0, 0)
    door(1.1, .86); window(2.75, .86, 2.2); window(-2.55, -2.82, 2.0)
    bx(-1.5, 3.6, -2.9, -2.5, 0, 1.75, PLAS, .05); bx(-1.55, .15, -2.98, -2.42, 1.75, 1.87, TILE, .03); bx(1.75, 3.68, -2.98, -2.42, 1.75, 1.87, TILE, .03); bx(3.2, 3.6, -2.5, .9, 0, 1.75, PLAS, .05); bx(3.12, 3.68, -2.6, .9, 1.75, 1.87, TILE, .03); bx(.15, 1.75, -3.0, -2.4, 0, 1.76, DARK)
    for x in (.15, 1.75): bx(x - .16, x + .16, -3.06, -2.36, 0, 2.3, STONE, .03)
    bx(-.1, 2.0, -3.1, -2.3, 2.3, 2.52, STONE, .03); gable_roof(-.2, 2.1, -3.15, -2.25, 2.52, 2.85, TILE, "x", .15); o = bx(.32, .95, -3.12, -3.05, .06, 2.25, WOOD, .01); o.rotation_euler = (0, 0, -.0)
    lathe("well", [(.5, 0), (.54, .5), (.58, .6), (.44, .6), (.42, .1), (0, .1)], STONE, (2.35, -1.6, 0), seg=22); rod((1.85, -1.6, 0), (1.85, -1.6, 1.5), .05, WOOD); rod((2.85, -1.6, 0), (2.85, -1.6, 1.5), .05, WOOD); rod((1.75, -1.6, 1.45), (2.95, -1.6, 1.45), .06, WOOD); amph(-1.1, -2.0); amph(-.8, -2.15, 0, .8); vine(-1.4, -.6, -2.7, -2.45, 1.9, 8)
elif V == "h4":
    block(-3.6, 3.6, -.6, 3.5, 6.1, "m"); roof(-3.6, 3.6, -.6, 3.5, 6.1, .27, True, "r"); y = -.62; steps(-3.6, 3.6, -2.7, -.6, 2)
    for k in range(4): doric(-3.1 + k * 2.066, -2.35, .34, 2.75, .23)
    entab(-3.45, 3.45, -2.35, 3.09, unit=.69); bx(-3.6, 3.6, -2.7, -.6, 4.02, 4.12, WOOD); 
    for k in range(4): bx(-3.38 + k * 2.18, -3.14 + k * 2.18, -2.55, -2.31, 4.12, 5.35, WOOD, .02)
    bx(-3.45, 3.45, -2.5, -2.36, 4.95, 5.05, WOOD, .01); [bx(x - .022, x + .022, -2.46, -2.41, 4.12, 4.95, WOOD) for x in frange(-3.25, 3.25, 34)]; bx(-3.5, 3.5, -2.58, -2.28, 5.35, 5.52, WOOD, .02)
    o = box("lean", 7.5, 2.35, .09, (0, -1.62, 5.86), TILE); o.rotation_euler = (.25, 0, 0)
    for k in range(18): c = box(nm("lc"), .12, 2.35, .1, (-3.57 + k * .42, -1.62, 5.94), TILE, bevel=.04); c.rotation_euler = (.25, 0, 0)
    door(0, y, 1.3, 2.4); [window(x, y, 2.35, w=.7, h=.8) for x in (-2.3, 2.3)]; [window(x, y, 4.9, w=.75, h=1.1) for x in (-2.3, 2.3)]; bx(-.5, .5, y - .1, y + .1, 4.14, 5.4, DARK); window(3.62, 1.4, 2.4, "x"); window(3.62, 1.4, 4.9, "x"); window(-3.62, 1.4, 4.9, "x")
    amph(-1.2, -1.0, .34); amph(1.2, -1.0, .34); amph(1.55, -1.2, .34, .8); vine(-3.5, -2.2, -2.62, -2.4, 5.0, 10)
elif V == "l1":
    for x, y, h in ((-1.6, -1, 2.1), (1.6, -1, 2.1), (-1.6, 1, 2.75), (1.6, 1, 2.75)): rod((x, y, 0), (x, y, h), .07, WOOD, 9)
    rod((-1.9, -1, 2.1), (1.9, -1, 2.1), .06, WOOD); rod((-1.9, 1, 2.75), (1.9, 1, 2.75), .06, WOOD); shed(-1.95, 1.95, -1.4, 2.0, 1.35, 2.92, TILE)
    for k in range(10): c = box(nm("lc"), .12, 2.88, .1, (-1.85 + k * .41, -.02, 2.55), TILE, bevel=.04); c.rotation_euler = (math.atan2(.92, 2.75), 0, 0)
    bx(-1.55, 1.55, .95, 1.03, 0, 2.6, EARTH, .02); bx(-1.1, .1, .15, .8, 0, .62, WOOD, .03); [bx(-1.13, .13, .15 + q, .22 + q, 0, .66, IRON_, .006) for q in (.1, .45)]; o = bx(-1.1, .1, .78, .84, .62, 1.2, WOOD, .03); [scroll(-1. + k * .13, .45 + (k % 2) * .06, .66 + (k % 3) * .04) for k in range(8)]
    lathe("bask", [(.2, 0), (.27, .2), (.29, .42), (.24, .42), (.2, .06), (0, .06)], WOOD, (.75, .5, 0), seg=18); [rod((.75 + .1 * math.cos(k * 1.3), .5 + .1 * math.sin(k * 1.3), .1), (.75 + .17 * math.cos(k * 1.3), .5 + .17 * math.sin(k * 1.3), .72), .033, PAP) for k in range(6)]
    bx(-.55, .85, -.85, -.25, .66, .72, WOOD, .02); [bx(x - .035, x + .035, y - .035, y + .035, 0, .66, WOOD) for x in (-.45, .75) for y in (-.78, -.32)]; cloth("open", lambda u, v: (-.2 + .55 * u, -.72 + .34 * v, .735 + .03 * (abs(u - .5) * 2) ** 4), 12, 3, PAP, .006); amph(1.35, -.6, 0, .8)
elif V == "l2":
    steps(-2.2, 2.2, -1.2, 1.3, 2); z = .34
    for x in (-2.0, 2.0):
        for y in (-1.0, 1.1): bx(x - .11, x + .11, y - .11, y + .11, z, z + 2.7, WOOD, .02); bx(x - .17, x + .17, y - .17, y + .17, z, z + .16, STONE, .02)
    for y in (-1., 1.1): bx(-2.25, 2.25, y - .1, y + .1, z + 2.7, z + 2.92, WOOD, .02)
    bx(-2., 2., 1.08, 1.2, z, z + 2.7, PLAS, .02); [bx(x - .05, x + .05, -.9, 1.1, z, z + 1.0, WOOD, .01) for x in (-2., 2.)]
    shelf(-1.8, 1.8, 1.05, z + .1, z + 2.45, 6); roof(-2.0, 2.0, -1.0, 1.1, z + 2.92, .34, True, "r")
    bx(-.75, .75, -.75, -.2, z + .7, z + .76, WOOD, .015); [bx(x - .04, x + .04, y - .04, y + .04, z, z + .7, WOOD) for x in (-.65, .65) for y in (-.68, -.27)]; [scroll(-.4 + k * .16, -.5, z + .8, .3) for k in range(3)]; lathe("lamp", [(.05, 0), (.03, .05), (.03, .3), (.09, .34), (0, .36)], GOLD, (.5, -.45, z + .76), seg=12)
elif V == "l3":
    block(-3.6, 3.6, -.4, 3.4, 5.0, "m"); roof(-3.6, 3.6, -.4, 3.4, 5.0, .3, False, "r"); steps(-3.6, 3.6, -1.75, -.4, 3); z = .51; F = -.42
    bx(-3.62, 3.62, F - .1, F + .05, z, 5.0, MARB, .01)
    for x in (-2.95, -1.05, 1.05, 2.95): bx(x - .32, x + .32, -1.55, -.95, z, z + .75, MARB, .02); ionic(x, -1.25, z + .75, 3.2, .18); bx(x - .2, x + .2, F - .2, F, z, z + 3.95, MARB, .01)
    for a, b in ((-3.25, -.75), (.75, 3.25)):
        bx(a, b, -1.5, -.4, z + 3.95, z + 4.2, MARB, .01); bx(a - .05, b + .05, -1.56, -.4, z + 4.2, z + 4.3, MARB); bx(a, b, -1.48, -.4, z + 4.3, z + 4.6, RED); [bx(q - .08, q + .08, -1.53, -1.47, z + 4.34, z + 4.56, GOLD, .02) for q in frange(a + .2, b - .2, 7)]; bx(a - .15, b + .15, -1.7, -.4, z + 4.6, z + 4.75, MARB, .015)
    prism("ped", [(-1.35, 0), (1.35, 0), (0, .62)], .5, MARB, (0, -.8, z + 4.35)); bx(-1.4, 1.4, -1.1, -.4, z + 4.2, z + 4.35, MARB, .01)
    bx(-.75, .75, F - .16, F - .05, z, z + 2.9, DARK); [bx(s * .85 - .13, s * .85 + .13, F - .28, F, z, z + 3.0, MARB, .02) for s in (-1, 1)]; bx(-1.1, 1.1, F - .34, F, z + 3.0, z + 3.3, MARB, .02)
    for s in (-1, 1):   # niches with the four virtues' stand-ins: a statue in each
        x = s * 2.0; bx(x - .42, x + .42, F - .13, F - .06, z + .8, z + 2.7, BLUE); bx(x - .55, x + .55, F - .28, F, z + 2.7, z + 2.88, MARB, .01); bx(x - .5, x + .5, F - .34, F, z + .66, z + .8, MARB, .01)
        lathe(nm("rob"), [(.2, 0), (.17, .3), (.15, .6), (.19, .95), (.2, 1.1), (.07, 1.24), (.06, 1.28), (.11, 1.36), (.115, 1.46), (.07, 1.56), (0, 1.58)], MARB, (x, F - .2, z + .8), seg=16)
    for s in (-1, 1): window(s * 3.62, 1.5, 3.4, "x", w=.8, h=1.2)
elif V == "l4":
    R = 3.2 / 2 / math.sin(math.pi / 8); AP = R * math.cos(math.pi / 8); Z0 = .54; HW = 8.7
    for k in range(3): lathe(nm("stp"), [(R + .95 - k * .3, 0), (R + .95 - k * .3, .18), (0, .18)], STONE, (0, 0, k * .18), seg=8).rotation_euler = (0, 0, math.pi / 8)
    for k in range(8):
        a = k * math.pi / 4 - math.pi / 2; wins = [(0, 5.0, .62, 1.25, "round")] if k % 2 == 0 else []; dr = [(0, .0, 1.15, 2.45, "flat")] if k in (7, 1) else []
        wall(-1.6, 1.6, 0, HW, .55, MARB, wins + dr, (math.cos(a) * (AP - .27), math.sin(a) * (AP - .27), Z0), a + math.pi / 2, glass=DARK, trim=MARB, tw=.14)
        c, s = math.cos(a), math.sin(a)
        def on(u, d, z, sx, sy, sz, m, bv=.01): return box(nm("t"), sx, sy, sz, (c * (AP + d) - s * u, s * (AP + d) + c * u, Z0 + z), m, bv, a + math.pi / 2)
        for z, h, d in ((.12, .24, .08), (3.6, .12, .06), (6.55, .1, .07), (8.35, .14, .12), (8.6, .22, .3)): on(0, d / 2, z, 3.3 + d * .83, d + .05, h, MARB)
        # the wind of this side: a winged figure flying across the frieze, a sundial scratched below
        on(0, .0, 7.45, 3.0, .06, 1.6, BLUE, 0); on(.1, .06, 7.4, 1.25, .16, .34, MARB, .08).rotation_euler = (0, -.22, a + math.pi / 2); on(.95, .07, 7.68, .3, .2, .34, MARB, .1); w1 = on(-.1, .06, 7.85, .75, .08, .3, GOLD, .03); w1.rotation_euler = (0, .5, a + math.pi / 2); on(-.85, .06, 7.15, .7, .1, .14, MARB, .05).rotation_euler = (0, -.4, a + math.pi / 2); on(.6, .1, 7.15, .5, .1, .1, MARB, .04)
        for q in range(-3, 4): on(q * .16, .02, 3.05 - abs(q) * .05, .018, .03, .75, DARK, 0)
    o = lathe("roof", [(R + .28, 0), (R + .28, .12), (.55, 2.2), (0, 2.2)], TILE, (0, 0, Z0 + HW), seg=8); o.rotation_euler = (0, 0, math.pi / 8)
    for k in range(24): a = k * math.tau / 24; rod((math.cos(a) * (R * (.985 if k % 3 else .96) + .1), math.sin(a) * (R * .97 + .1), Z0 + HW + .22), (math.cos(a) * .55, math.sin(a) * .55, Z0 + HW + 2.24), .055, TILE, 6)
    lathe("cap", [(.6, 0), (.62, .18), (.4, .26), (.34, .8), (.5, .95), (.5, 1.05), (0, 1.05)], MARB, (0, 0, Z0 + HW + 2.15), seg=20); rod((0, 0, Z0 + HW + 3.2), (0, 0, Z0 + HW + 4.3), .035, GOLD); box("tri", .75, .08, .22, (.12, 0, Z0 + HW + 4.0), GOLD, .04).rotation_euler = (0, .3, .5); lathe("trh", [(.1, 0), (.13, .12), (0, .24)], GOLD, (.42, .2, Z0 + HW + 3.9), seg=10)
    for k in (7, 1):    # two little porches
        a = k * math.pi / 4 - math.pi / 2; c, s = math.cos(a), math.sin(a)
        def P(u, d): return (c * (AP + d) - s * u, s * (AP + d) + c * u)
        box(nm("pf"), 2.7, 1.7, Z0, (*P(0, .85), Z0 / 2), STONE, .015, a + math.pi / 2)
        for u in (-.98, .98): fluted_shaft(nm("ps"), 2.4, .19, .16, 16, MARB, (*P(u, 1.3), Z0), seg=48, rings=2, depth=.03); lathe(nm("pc"), [(.16, 0), (.2, .1), (.27, .26), (.24, .3), (0, .3)], MARB, (*P(u, 1.3), Z0 + 2.4), seg=16); box(nm("pa"), .5, .5, .08, (*P(u, 1.3), Z0 + 2.74), MARB, .01, a + math.pi / 2)
        box(nm("pe"), 2.6, 1.7, .36, (*P(0, .8), Z0 + 2.96), MARB, .015, a + math.pi / 2); prism(nm("pg"), [(-1.4, 0), (1.4, 0), (0, .55)], 1.75, MARB, (*P(0, .78), Z0 + 3.14), rz=a + math.pi / 2)
elif V == "t1":
    for k, (x, y, m) in enumerate(((-2.3, -.6, RED), (.2, -1.6, BLUE), (2.6, -.5, RED))):
        an = (k - 1) * .35; ca, sa = math.cos(an), math.sin(an); f = lambda u, v, x=x, y=y, ca=ca, sa=sa: (x + (1.9 * u - .95) * ca - (1.25 * v - .62) * sa, y + (1.9 * u - .95) * sa + (1.25 * v - .62) * ca, .03 + .012 * math.sin(u * 17 + v * 9)); cloth(nm("rug"), f, 16, 10, m, .02)
        for q in range(5): p = f(.1 + q * .2, .5); box(nm("strp"), .08, 1.2, .012, (p[0], p[1], .052), CANV, 0, an)
        o = lathe(nm("cush"), [(.0, 0), (.24, .02), (.28, .08), (.24, .15), (0, .17)], CANV, (x + .35, y + .1, .04), seg=16)
    for k, (x, y, s) in enumerate(((-3.6, .5, .5), (-1.2, -.2, .38), (1.4, -.1, .42), (3.9, .6, .52), (0, -3.0, .4))): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=s); [setattr(v, "co", Vector((v.co.x * 1.25, v.co.y, max(-s * .4, v.co.z * .62))) * (1 + .09 * math.sin(v.co.x * 9 + k) * math.cos(v.co.y * 8))) for v in bm.verts]; mesh_from_bm(nm("st"), bm, STONE, (x, y, s * .3))
    amph(-2.9, .9, 0, .9); amph(3.2, 1.3, 0, .8)
elif V == "t2":
    P = [(-4.4, -2.2, 2.7), (0, -2.4, 2.9), (4.4, -2.2, 2.7), (-4.4, 2.2, 3.3), (0, 2.4, 3.6), (4.4, 2.2, 3.3)]
    for x, y, h in P: rod((x, y, 0), (x, y, h + .15), .075, WOOD, 10, .06); lathe(nm("k"), [(.04, 0), (.08, .05), (0, .13)], GOLD, (x, y, h + .13), seg=10)
    for q, (a, b, c, d) in enumerate(((P[0], P[1], P[3], P[4]), (P[1], P[2], P[4], P[5]))):
        n = 6
        for k in range(n):
            f = lambda u, v, k=k: (lambda s: (a[0] * (1 - s) * (1 - v) + b[0] * s * (1 - v) + c[0] * (1 - s) * v + d[0] * s * v, (a[1] * (1 - s) + b[1] * s) * (1 - v) + (c[1] * (1 - s) + d[1] * s) * v, (a[2] * (1 - s) + b[2] * s) * (1 - v) + (c[2] * (1 - s) + d[2] * s) * v - .42 * math.sin(math.pi * s) * math.sin(math.pi * v) + .02))((k + u) / n); cloth(nm("sail"), f, 3, 12, CANV if k % 2 else RED, .02)
    for x, y, h in (P[0], P[2], P[3], P[5]): s = 1 if x > 0 else -1; t = 1 if y > 0 else -1; rod((x, y, h), (x + s * 1.1, y + t * .9, .05), .013, PAP, 5); rod((x + s * 1.08, y + t * .88, .2), (x + s * 1.18, y + t * .96, -.1), .03, WOOD, 6)
    for r in range(2):
        for x in (-2.9, 0, 2.9): y = -.3 - r * 1.35; bx(x - 1.05, x + 1.05, y - .2, y + .2, .4, .48, WOOD, .02); [bx(x + q - .05, x + q + .05, y - .16, y + .16, 0, .4, WOOD, .01) for q in (-.85, .85)]
    rod((-.75, 1.5, 0), (-.35, 1.75, 1.9), .04, WOOD); rod((.75, 1.5, 0), (.35, 1.75, 1.9), .04, WOOD); rod((0, 2.2, 0), (0, 1.75, 1.85), .04, WOOD); o = bx(-.75, .75, 1.52, 1.58, .85, 1.75, WOOD, .02); bx(-.68, .68, 1.5, 1.53, .91, 1.69, DARK); [rod((-.5 + k * .3, 1.49, 1.1 + .35 * (k % 2)), (-.3 + k * .3, 1.49, 1.4 - .25 * (k % 2)), .012, PAP, 5) for k in range(4)]; amph(3.9, 1.6); amph(-3.9, 1.5, 0, .85)
elif V == "t3":
    LN, DP = 13.2, 5.2; steps(-LN / 2, LN / 2, -DP / 2, DP / 2, 3); z = .51; y0 = -DP / 2 + .45
    for k in range(6): doric(-LN / 2 + .5 + k * (LN - 1.) / 5, y0, z, 3.7, .33)
    entab(-LN / 2 + .1, LN / 2 - .1, y0, z + 3.7, unit=.62); bx(-LN / 2 + .1, LN / 2 - .1, DP / 2 - .55, DP / 2 - .1, z, z + 4.55, PLAS, .02); bx(-LN / 2 + .08, LN / 2 - .08, DP / 2 - .6, DP / 2 - .05, z, z + .9, STONE, .02)
    for s in (-1, 1): bx(s * (LN / 2 - .3) - .22, s * (LN / 2 - .3) + .22, y0 + .1, DP / 2 - .1, z, z + 4.55, PLAS, .02); bx(s * (LN / 2 - .3) - .3, s * (LN / 2 - .3) + .3, y0 - .3, y0 + .3, z, z + 3.7, MARB, .02); entx = s * (LN / 2 - .12); bx(entx - .1, entx + .1, y0, DP / 2 - .1, z + 3.7, z + 4.55, MARB)
    roof(-LN / 2 + .1, LN / 2 - .1, -DP / 2 + .1, DP / 2, z + 4.62, .26, True, "r")
    for k in range(5): x = -LN / 2 + 1.75 + k * (LN - 3.5) / 4; bx(x - .85, x + .85, DP / 2 - .66, DP / 2 - .58, z + 1.35, z + 2.65, BLUE if k % 2 else RED); [lathe(nm("fig"), [(.13, 0), (.1, .4), (.13, .62), (.05, .72), (.08, .8), (0, .92)], CANV if q else GOLD, (x - .4 + q * .4, DP / 2 - .68, z + 1.5), seg=10) for q in range(3)]
    bx(-LN / 2 + .7, LN / 2 - .7, DP / 2 - 1.05, DP / 2 - .6, z + .38, z + .46, MARB, .015); [bx(x - .12, x + .12, DP / 2 - .98, DP / 2 - .62, z, z + .38, MARB, .01) for x in frange(-LN / 2 + 1, LN / 2 - 1, 7)]
elif V == "t4":
    # the audience sits in the half circle at the front, the stage wall stands behind: you look over their heads at the speaker
    N_, R0, T, RI = 7, 3.0, .68, .36
    def ring(r0, r1, z0, z1, m, a0=math.pi, a1=math.tau, n=48):
        bm = bmesh.new(); vs = []
        for i in range(n + 1): a = a0 + (a1 - a0) * i / n; c, s = math.cos(a), math.sin(a); vs.append([bm.verts.new((r * c, r * s, z)) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))])
        for p, q in zip(vs, vs[1:]):
            for k in range(4): bm.faces.new((p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4]))
        bm.faces.new(vs[0][::-1]); bm.faces.new(vs[-1]); return mesh_from_bm(nm("ring"), bm, m, (0, 1.2, 0))
    for k in range(4): ring(R0 + k * T, R0 + 4 * T + .3, k * RI, (k + 1) * RI, MARB); ring(R0 + k * T - .03, R0 + k * T + .3, (k + 1) * RI - .05, (k + 1) * RI + .005, STONE)
    for k in range(5): a = math.pi + math.pi * (k + .0) / 4; ca, sa = math.cos(a), math.sin(a); [box(nm("sr"), .34, .7, RI / 2, (ca * (R0 + (q + .25) * T / 1.0), 1.2 + sa * (R0 + (q + .25) * T), q * RI + RI * .25), STONE, .01, a) for q in range(4)] if 0 < k < 4 else None
    lathe("orch", [(R0 - .05, 0), (R0 - .05, .05), (0, .05)], MARB, (0, 1.2, 0), seg=48); lathe("ros", [(1.1, 0), (1.1, .03), (0, .03)], RED, (0, 1.2, .045), seg=32); lathe("ros2", [(.7, 0), (.7, .03), (0, .03)], MARB, (0, 1.2, .055), seg=8)
    bx(-5.4, 5.4, 2.5, 4.7, 0, .75, MARB, .02); [bx(x - .35, x + .35, 2.44, 2.5, .12, .62, RED if k % 2 else BLUE) for k, x in enumerate(frange(-4.6, 4.6, 9))]; [bx(-.75, .75, 2.5 - .3 * (3 - q), 2.5, q * .25, (q + 1) * .25, STONE, .01) for q in range(3)]
    bx(-5.4, 5.4, 4.3, 4.75, .75, 5.0, PLAS, .02); bx(-5.45, 5.45, 4.25, 4.8, .75, 1.5, STONE, .02)
    for x in (-4.9, -3.3, -1.5, 1.5, 3.3, 4.9): bx(x - .27, x + .27, 3.55, 4.1, .75, 1.15, MARB, .015); ionic(x, 3.82, 1.15, 2.9, .165)
    for a, b in ((-5.2, -3.0), (-1.8, 1.8), (3.0, 5.2)): bx(a, b, 3.6, 4.3, 4.05, 4.3, MARB, .01); bx(a - .1, b + .1, 3.5, 4.3, 4.3, 4.42, MARB, .01)
    prism("ped", [(-1.95, 0), (1.95, 0), (0, .85)], .7, MARB, (0, 3.92, 4.42)); [bx(x - .5, x + .5, 4.22, 4.31, .75, 3.0, DARK) for x in (-4.1, 0, 4.1)]; [bx(x - .7, x + .7, 4.12, 4.32, 3.0, 3.2, MARB, .01) for x in (-4.1, 0, 4.1)]
    bx(-5.6, 5.6, 4.1, 4.95, 5.0, 5.15, TILE, .02)
OUT = f"m/_raw_home_{V}.glb"; finish(OUT, 16)
