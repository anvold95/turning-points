"""Things on wheels, drawn as bodies and not as boxes: a skin pulled over cross-sections, wheel arches cut out, glass set in, seams, bumpers, lamps, mirrors, seats you can see through the windows.
No make is copied. python3.11 blender/cars.py cab|car|bus|van -> m/_raw_ny_cab.glb ...   metres, front = -X."""
import sys, os, math, random
import bpy, bmesh
from mathutils import Matrix, Vector
os.environ["NYLIB"] = "1"; ARG = sys.argv[1]; sys.argv[1] = "lib"
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyc.py")).read().split('if N == "arch": arch()')[0])
import _common; _common._nosoft.append(1); random.seed(3); C, S_ = math.cos, math.sin
RUB = P("rub", (.035, .035, .04), .75); GLS = P("glass_car", (.10, .15, .20), .08); CHR = P("chrome", (.80, .82, .85), .22, .7); LW = P("lamp_w", (1, .95, .78), .15); LR = P("lamp_r", (.78, .06, .05), .2); LO = P("lamp_o", (.98, .52, .08), .2); INN = P("seat", (.24, .19, .16), .85); BLK = P("cab_black", (.03, .03, .035), .5); SEAM = P("seam", (.05, .05, .06), .8)
def smooth(o, a=.7): [setattr(p, "use_smooth", True) for p in o.data.polygons]; e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = a; return o
def cat(P_, t):      # a smooth curve through keyed stations [(x, a, b, ...)]
    i = max(0, min(len(P_) - 2, next((k for k in range(len(P_) - 1) if P_[k + 1][0] >= t), len(P_) - 2))); a, b, c, d = P_[max(0, i - 1)], P_[i], P_[i + 1], P_[min(len(P_) - 1, i + 2)]; u = (t - b[0]) / max(1e-6, c[0] - b[0]); o = []
    for k in range(1, len(b)):
        m0 = (c[k] - a[k]) / max(1e-6, c[0] - a[0]) * (c[0] - b[0]); m1 = (d[k] - b[k]) / max(1e-6, d[0] - b[0]) * (c[0] - b[0]); s = c[k] - b[k]
        if abs(s) < 1e-6 or m0 * s < 0: m0 = 0
        if abs(s) < 1e-6 or m1 * s < 0: m1 = 0
        if s: m0 = math.copysign(min(abs(m0), 3 * abs(s)), s) if m0 else 0; m1 = math.copysign(min(abs(m1), 3 * abs(s)), s) if m1 else 0
        o.append((2 * u ** 3 - 3 * u * u + 1) * b[k] + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * c[k] + (u ** 3 - u * u) * m1)
    return o
def ring_pts(W, T, z0, zb, zt, bulge, r):      # half a cross-section, sill to roof; eleven corners, each with its own softness
    A = [(0, z0), (W - .10, z0), (W - .02, z0 + .07), (W + bulge, z0 + (zb - z0) * .52), (W - .005, zb - .05), (W - .035, zb), (W - .06, zb + .012)]
    h = max(0, zt - zb - .012); B_ = [(T + (W - .06 - T) * .10, zb + .012 + h * .80), (T - r * .25, zb + .012 + h * .93), (T - r, zt), (0, zt + .025)]; return A + B_
NS = [2, 2, 6, 5, 1, 1, 7, 2, 2, 7]      # how finely each piece between two corners is cut
def dense(R_):
    O = [R_[0]]
    for (a, b), n in zip(zip(R_, R_[1:]), NS): O += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    for _ in range(2): O = [O[0]] + [((O[i - 1][0] + 2 * O[i][0] + O[i + 1][0]) / 4, (O[i - 1][1] + 2 * O[i][1] + O[i + 1][1]) / 4) for i in range(1, len(O) - 1)] + [O[-1]]
    return O
CU = [0]
for n in NS: CU.append(CU[-1] + n)
def body(K, paint, side=(), wind=(), bulge=.03, r=.22, n=110, low=None, zlow=0, nose=.10):
    """K: [(x, W, T, z0, zbelt, zroof)]; side: [(x0, x1)] side windows; wind: [(x0, x1)] stretches where the top skin is a windscreen"""
    X0, X1 = K[0][0], K[-1][0]; X = [X0 + (X1 - X0) * i / n for i in range(n + 1)]; bm = bmesh.new(); G = []; SEC = lambda x: dense(ring_pts(*cat(K, x), bulge, r))
    for x in X:
        H = SEC(x); G.append([bm.verts.new((x, -y, z)) for y, z in H] + [bm.verts.new((x, y, z)) for y, z in H[-2:0:-1]])
    m = len(G[0]); h = CU[-1]; MATS = [paint, GLS, low or paint]; gl = []
    for i in range(n):
        xm = (X[i] + X[i + 1]) / 2
        for j in range(m):
            f = bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][(j + 1) % m], G[i][(j + 1) % m])); q = j if j < h else m - 1 - j; z = f.calc_center_median().z
            if CU[6] + 1 <= q < CU[7] - 0 and any(a < xm < b for a, b in side): f.material_index = 1; gl.append(f)
            elif q >= CU[8] and any(a < xm < b for a, b in wind): f.material_index = 1; gl.append(f)
            elif low and z < zlow: f.material_index = 2
    bm.faces.new(G[0][::-1]); bm.faces.new(G[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if gl: bmesh.ops.inset_region(bm, faces=gl, thickness=.018, depth=-.016, use_even_offset=True)
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new(nm("bd")); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nm("bd"), me); bpy.context.collection.objects.link(o); [me.materials.append(q) for q in MATS]
    return o, SEC
def arches(o, xs, z, r, W):      # cut the wheel arches out, dark inside
    for x in xs:
        for q in (-1, 1):
            c = lathe(nm("cu"), [(.001, 0), (r, 0), (r, .42), (.001, .42)], RUB, (0, 0, 0), 32); c.rotation_euler = (math.pi / 2, 0, 0); c.location = (x, q * (W + .10) + (.42 if q < 0 else 0), z); bpy.context.view_layer.update(); b = o.modifiers.new("c", "BOOLEAN"); b.operation = "DIFFERENCE"; b.object = c; b.solver = "EXACT"; b.material_mode = "TRANSFER" if hasattr(b, "material_mode") else b.material_mode
            bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="c"); bpy.data.objects.remove(c)
def wheel(x, y, z, r, w, q, rim=CHR, hub=None, spokes=0):      # tyre with a tread, a dished rim, a cap and five nuts
    T_ = [(r * .62, -w * .42), (r * .80, -w * .50), (r * .95, -w * .47), (r * .99, -w * .36), (r, -w * .30)] + [(r - (.010 if k % 2 else 0), -w * .30 + w * .60 * k / 8) for k in range(1, 9)] + [(r * .99, w * .36), (r * .95, w * .47), (r * .80, w * .50), (r * .62, w * .42)]
    L = [lathe(nm("ty"), T_, RUB, (0, 0, 0), 40), lathe(nm("ri"), [(r * .64, w * .44), (r * .60, w * .46), (r * .56, w * .36), (r * .50, w * .22), (r * .30, w * .26), (r * .22, w * .34), (.001, w * .38)], rim, (0, 0, 0), 32)]
    L += [ball(r * .40 * C(a), r * .40 * S_(a), w * .25, r * .055, hub or BLK, 10) for a in [k / 5 * math.tau for k in range(5)]]
    if spokes: L += [ball(r * .50 * C(a), r * .50 * S_(a), w * .20, r * .085, BLK, 10, .25) for a in [k / spokes * math.tau for k in range(spokes)]]
    for o in L: smooth(o); M4 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2 if q < 0 else -math.pi / 2, 4, "X"); o.matrix_world = M4 @ o.matrix_world
def tube(P_, r, m, seg=8): [rod(a, b, r, m, seg) for a, b in zip(P_, P_[1:])]; [ball(*p, r, m, seg) for p in P_[1:-1]]
def line(SEC, x0, x1, zf, r, m, out=.004, n=26):      # a strip that follows the skin at a given height
    for q in (-1, 1):
        L = []
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n; H = SEC(x); z = zf(x); y = max([H[k][0] + (H[k + 1][0] - H[k][0]) * (z - H[k][1]) / (H[k + 1][1] - H[k][1] or 1e-6) for k in range(len(H) - 1) if min(H[k][1], H[k + 1][1]) <= z <= max(H[k][1], H[k + 1][1])] or [0]); L.append((x, q * (y + out), z))
        tube(L, r, m, 6)
def seam(SEC, x, z0, z1, m=SEAM, r=.006, lean=0):      # the gap round a door
    for q in (-1, 1):
        L = []
        for i in range(15):
            z = z0 + (z1 - z0) * i / 14; xx = x + lean * i / 14; H = SEC(xx); y = max([H[k][0] + (H[k + 1][0] - H[k][0]) * (z - H[k][1]) / (H[k + 1][1] - H[k][1] or 1e-6) for k in range(len(H) - 1) if min(H[k][1], H[k + 1][1]) <= z <= max(H[k][1], H[k + 1][1])] or [0]); L.append((xx, q * (y + .001), z))
        tube(L, r, m, 5)
def lamp(x, y, z, r, m, fx=-1, ringm=CHR, sz=1): a = lathe(nm("lp"), [(.001, .05), (r * .5, .045), (r * .86, .022), (r, 0)], m, (0, 0, 0), 24); b = lathe(nm("lr"), [(r, -.01), (r * 1.14, 0), (r * 1.12, .02), (r * .98, .016)], ringm, (0, 0, 0), 24); [setattr(o, "matrix_world", Matrix.Translation((x, y, z)) @ Matrix.Rotation(-math.pi / 2 if fx < 0 else math.pi / 2, 4, "Y") @ Matrix.Diagonal((sz, 1, 1, 1))) or smooth(o) for o in (a, b)]
def rb(x0, x1, y0, y1, z0, z1, m, b=.03): o = bx(x0, x1, y0, y1, z0, z1, m, min(b, .45 * min(x1 - x0, y1 - y0, z1 - z0))); [setattr(d, "segments", 3) for d in o.modifiers if d.type == "BEVEL"]; return smooth(o, 1.2)
def seats(xs, W, z, m=INN): [(rb(x - .22, x + .26, q * W * .52 - .24, q * W * .52 + .24, z, z + .16, m, .06), rb(x + .20, x + .34, q * W * .52 - .23, q * W * .52 + .23, z + .1, z + .72, m, .06)) for x in xs for q in (-1, 1)]
if ARG in ("cab", "car"):
    TX = ARG == "cab"; Y = P("cab_yellow", (.98, .62, .03), .3) if TX else P("car_paint", (.9, .9, .9), .3); w = .90
    K = [(-2.45, .66, .40, .30, .56, .60), (-2.38, .80, .52, .26, .66, .70), (-2.1, .88, .64, .24, .78, .82), (-1.5, w, .70, .24, .86, .91), (-1.02, w, .74, .24, .90, .95), (-.30, w, .66, .24, .92, 1.40), (.2, w, .67, .24, .92, 1.47), (.9, w, .66, .24, .92, 1.44), (1.62, w, .70, .24, .92, 1.03), (2.0, .88, .70, .25, .90, .985), (2.36, .82, .62, .30, .84, .92), (2.45, .72, .50, .36, .74, .80)]
    o, SEC = body(K, Y, side=[(-.52, .38), (.46, 1.16)], wind=[(-.90, -.38), (1.06, 1.50)], n=120); arches(o, (-1.52, 1.50), .34, .40, w); smooth(o, .9)
    [wheel(x, q * .80, .335, .335, .22, q, spokes=0 if TX else 8) for x in (-1.52, 1.50) for q in (-1, 1)]
    seam(SEC, -.86, .34, .92); seam(SEC, .42, .34, .92); seam(SEC, 1.10, .60, .92, lean=.05); line(SEC, -.86, 1.10, lambda x: .33, .005, SEAM); line(SEC, -2.0, 2.1, lambda x: .60, .011, BLK if TX else CHR); line(SEC, -.98, 1.5, lambda x: .945, .007, CHR)
    for x in (.22, 1.02):
        for q in (-1, 1): rb(x - .09, x + .09, q * .905 - .014, q * .905 + .014, .775, .80, CHR, .01)      # door handles
    rb(-2.56, -2.36, -.80, .80, .30, .50, BLK if TX else CHR, .07); rb(2.36, 2.56, -.80, .80, .32, .52, BLK if TX else CHR, .07); rb(-2.475, -2.42, -.46, .46, .52, .665, BLK, .02); [rb(-2.49, -2.44, -.44, .44, .54 + i * .028, .548 + i * .028, CHR, .003) for i in range(4)]
    for q in (-1, 1): lamp(-2.42, q * .60, .605, .085, LW, -1, CHR, 1); rb(-2.40, -2.25, q * .80 - .03, q * .80 + .03, .56, .64, LO, .02); rb(2.38, 2.47, q * .64 - .14, q * .64 + .14, .62, .78, LR, .025); rb(2.40, 2.475, q * .44 - .05, q * .44 + .05, .63, .77, LW, .02); rod((-.80, q * .88, .97), (-.82, q * 1.0, 1.02), .014, BLK); rb(-.88, -.78, q * 1.03 - .08, q * 1.03 + .08, .97, 1.11, Y, .03); rb(-.785, -.775, q * 1.03 - .065, q * 1.03 + .065, .985, 1.095, GLS, .003)
    rb(-2.585, -2.555, -.16, .16, .35, .45, PALE if "PALE" in globals() else LW, .006); rb(2.555, 2.585, -.16, .16, .56 - .19, .47, LW, .006); [rod((-.92, y, .965), (-.46, y + .42, 1.27), .009, BLK) for y in (-.50, .06)]; rod((1.9, .5, .24), (2.52, .5, .22), .03, CHR); seats((-.1, .86), 1.0, .50); o = lathe(nm("sw"), [(.17, -.012), (.185, 0), (.17, .012), (.158, 0), (.17, -.012)], BLK, (0, 0, 0), 24); o.matrix_world = Matrix.Translation((-.52, -.36, .94)) @ Matrix.Rotation(1.1, 4, "Y")
    if TX:
        H = lambda x, z: next((SEC(x)[k][0] for k in range(len(SEC(x))) if SEC(x)[k][1] >= z), .9)
        for q in (-1, 1):
            for i in range(26):
                for j in range(2):
                    if (i + j) % 2 == 0: x = -.80 + i * .073; y = H(x, .66) + .003; bx(x, x + .073, q * y - .004, q * y + .004, .625 + j * .05, .675 + j * .05, BLK, .0005)
            txt("TAXI", .02 if q < 0 else -.04, q * .925, .47, .17, BLK, .008, 0 if q < 0 else math.pi)
        rb(-.02, .30, -.30, .30, 1.50, 1.66, LW, .05); rb(-.05, .33, -.33, .33, 1.485, 1.515, BLK, .012); txt("7V84", -.027, 0, 1.58, .11, BLK, .006, -math.pi / 2); txt("7V84", .307, 0, 1.58, .11, BLK, .006, math.pi / 2)
elif ARG == "bus":
    B = P("egged_b", (.08, .25, .55), .35); W_ = P("egged_w", (.94, .93, .88), .35); w = 1.2
    K = [(-4.80, .92, .72, .52, 1.30, 2.70), (-4.74, 1.06, .90, .46, 1.38, 2.86), (-4.55, 1.17, 1.02, .42, 1.44, 2.98), (-4.1, w, 1.08, .40, 1.46, 3.05), (0, w, 1.09, .40, 1.46, 3.08), (4.1, w, 1.08, .40, 1.46, 3.05), (4.58, 1.17, 1.00, .44, 1.44, 2.96), (4.76, 1.05, .86, .50, 1.38, 2.80), (4.80, .92, .72, .56, 1.32, 2.68)]
    side = [(-4.42 + i * 1.02, -3.50 + i * 1.02) for i in range(8)]; side = [(-4.35, -3.55)] + [(-3.42 + i * 1.0, -2.52 + i * 1.0) for i in range(7)]
    o, SEC = body(K, W_, side=side, bulge=.02, r=.30, n=190, low=B, zlow=1.30); arches(o, (-2.95, 2.55), .50, .60, w); smooth(o, .9)
    [wheel(x, q * 1.06, .49, .49, .28, q, rim=W_, hub=CHR) for x in (-2.95, 2.55) for q in (-1, 1)]; line(SEC, -4.55, 4.55, lambda x: 1.33, .022, CHR, .004, 60); line(SEC, -4.5, 4.5, lambda x: .62, .014, CHR, .004, 60); line(SEC, -4.5, 4.5, lambda x: 2.72, .010, CHR, .002, 60)
    for a, b in side:      # each window in two halves, with a rail
        for q in (-1, 1): y = 1.145; rb(a + .02, b - .02, q * y - .012, q * y + .012, 2.12, 2.145, CHR, .006); rb((a + b) / 2 - .012, (a + b) / 2 + .012, q * y - .012, q * y + .012, 2.13, 2.50, CHR, .006)
    seam(SEC, -3.48, .55, 2.62, r=.010); seam(SEC, -2.46, 1.40, 2.62, r=.004)
    for y0, y1 in ((-.98, -.03), (.03, .98)): rb(-4.86, -4.765, y0, y1, 1.52, 2.42, GLS, .05); rb(-4.875, -4.80, y0 - .02, y1 + .02, 1.49, 1.53, CHR, .012); rb(-4.875, -4.78, y0 - .02, y1 + .02, 2.41, 2.45, CHR, .012); rod((-4.88, (y0 + y1) / 2, 1.53), (-4.88, (y0 + y1) / 2 + .3, 2.05), .010, BLK)
    rb(4.765, 4.84, -.8, .8, 1.62, 2.40, GLS, .06); rb(-4.87, -4.74, -.58, .58, 2.53, 2.78, BLK, .04); txt("12", -4.885, .30, 2.655, .19, LW, .01, -math.pi / 2); txt("BEZALEL", -4.885, -.14, 2.655, .14, LW, .01, -math.pi / 2)
    rb(-4.93, -4.74, -1.08, 1.08, .42, .60, CHR, .07); rb(4.74, 4.93, -1.08, 1.08, .46, .62, CHR, .07); rb(-4.86, -4.76, -.52, .52, .74, 1.18, BLK, .03); [rb(-4.89, -4.83, -.50, .50, .775 + k * .07, .80 + k * .07, CHR, .010) for k in range(6)]; lamp(-4.87, 0, 1.23, .06, B, -1)
    for q in (-1, 1): lamp(-4.80, q * .80, .92, .125, LW); lamp(-4.80, q * .80, 1.16, .05, LO); lamp(4.78, q * .82, 1.02, .07, LR, 1); lamp(4.78, q * .82, 1.20, .05, LO, 1); txt("JERUSALEM", .2, q * 1.226, 1.0, .34, W_, .012, 0 if q < 0 else math.pi); tube([(-4.66, q * 1.14, 2.3), (-4.92, q * 1.26, 2.34), (-4.94, q * 1.28, 2.2)], .013, CHR); rb(-4.965, -4.925, q * 1.28 - .09, q * 1.28 + .09, 1.92, 2.2, BLK, .015); rb(-.35, .45, q * 1.215 - .008, q * 1.215 + .008, .66, .92, B, .006)
    seats([-2.8 + i * .82 for i in range(9)], 1.3, 1.02, P("seat_red", (.50, .14, .10), .8)); rb(-1.8, 2.6, -.28, .28, 3.06, 3.15, W_, .04); [rb(-2.6 + i * 2.4, -2.1 + i * 2.4, -.25, .25, 3.07, 3.17, W_, .04) for i in range(3)]
elif ARG == "van":
    C1 = P("van_c", (.92, .86, .68), .35); C2 = P("van_g", (.25, .42, .38), .35); w = .88
    K = [(-2.12, .62, .44, .42, .98, 1.30), (-2.08, .74, .54, .36, 1.04, 1.52), (-1.95, .83, .62, .32, 1.08, 1.76), (-1.62, w, .70, .30, 1.10, 1.96), (-1.0, w, .74, .30, 1.10, 2.03), (.8, w, .75, .30, 1.10, 2.04), (1.8, w, .74, .30, 1.10, 2.01), (2.06, .82, .66, .34, 1.08, 1.88), (2.12, .72, .54, .42, 1.02, 1.70)]
    o, SEC = body(K, C1, side=[(-1.62, -.86), (-.72, .02), (.16, .90), (1.04, 1.66)], bulge=.035, r=.22, n=120, low=C2, zlow=1.03); arches(o, (-1.30, 1.28), .335, .40, w); smooth(o, .9)
    [wheel(x, q * .775, .325, .325, .19, q, rim=C1, hub=CHR) for x in (-1.30, 1.28) for q in (-1, 1)]; line(SEC, -1.95, 2.0, lambda x: 1.045, .012, CHR, .004, 40); seam(SEC, -.80, .36, 1.88); seam(SEC, -1.72, .70, 1.2); seam(SEC, .09, .36, 1.88)
    for y0, y1 in ((-.60, -.02), (.02, .60)): o = rb(-.02, .02, y0, y1, -.26, .26, GLS, .015); o.matrix_world = Matrix.Translation((-2.095, 0, 1.46)) @ Matrix.Rotation(.36, 4, "Y") @ o.matrix_world
    rb(2.06, 2.125, -.5, .5, 1.24, 1.62, GLS, .03); rb(-2.26, -2.08, -.80, .80, .34, .46, CHR, .05); rb(2.08, 2.24, -.80, .80, .36, .48, CHR, .05); [lamp(-2.125, q * .52, .78, .10, LW) or lamp(-2.09, q * .62, .98, .035, LO) or lamp(2.09, q * .66, .80, .05, LR, 1) or txt("KOL ISRAEL", .60, q * .925, .74, .20, C1, .010, 0 if q < 0 else math.pi) or rb(-1.0, -.86, q * .915 - .014, q * .915 + .014, .93, .96, CHR, .008) or tube([(-1.86, q * .80, 1.30), (-2.02, q * .98, 1.36)], .012, CHR) or lamp(-2.0, q * 1.0, 1.38, .075, BLK) for q in (-1, 1)]
    seats((-1.05,), 1.0, .72); rb(.1, 1.7, -.5, .5, 2.04, 2.09, CHR, .01); tube([(.9, .3, 2.05), (.9, .3, 5.2)], .028, IRON); [(rod((.9 - .5 + k * .05, .3, 4.0 + k * .28), (.9 + .5 - k * .05, .3, 4.0 + k * .28), .012, CHR), ball(.9 - .5 + k * .05, .3, 4.0 + k * .28, .02, BLK, 8), ball(.9 + .5 - k * .05, .3, 4.0 + k * .28, .02, BLK, 8)) for k in range(5)]; [rod((.9, .3, 4.0), (.9 + a, .3 + b, 2.06), .005, CHR) for a, b in ((-.9, -.9), (.9, -.8), (-.7, .4))]
finish(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", f"_raw_{'ny' if ARG in ('cab', 'car') else 'je'}_{ARG}.glb"), 16)
