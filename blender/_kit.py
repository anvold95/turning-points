"""Masonry kit on top of _common: walls with REAL arched openings (2D curves with holes, extruded), archivolts, buttresses, roofs."""
from _common import *
_k = [0]
def nm(p="k"): _k[0] += 1; return f"{p}{_k[0]}"
def bx(x0, x1, y0, y1, z0, z1, m, bev=0.0): return box(nm("b"), x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bevel=bev)
def frange(a, b, n): return [a + (b - a) * i / (n - 1) for i in range(n)]

def arch_pts(x, z, w, h, kind="round", n=10):
    """Outline of an opening: x centre, z sill, w wide, h high to the crown. kind: round, pointed, seg, flat"""
    r = w / 2; P = [(x - r, z)]
    if kind == "flat": return [(x - r, z), (x - r, z + h), (x + r, z + h), (x + r, z)]
    if kind == "round":
        s = z + h - r; P += [(x - r * math.cos(math.pi * i / n), s + r * math.sin(math.pi * i / n)) for i in range(n + 1)]
    elif kind == "seg":
        rise = w * .16; s = z + h - rise; P += [(x - r + w * i / n, s + rise * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
    else:   # equilateral-ish pointed arch, radius = w * .95
        R = w * .95; H = math.sqrt(R * R - (R - r) ** 2); s = z + h - H; a1 = math.acos((R - r) / R); m = n // 2
        P += [(x - r + R - R * math.cos(a1 * i / m), s + R * math.sin(a1 * i / m)) for i in range(m + 1)]
        P += [(x + r - R + R * math.cos(a1 * (m - i) / m), s + R * math.sin(a1 * (m - i) / m)) for i in range(1, m + 1)]
    return P + [(x + r, z)]

def plate(outer, holes, t, mat, org=(0, 0, 0), rz=0.0):
    """A wall: polygon (u, z) with holes, t thick (centred), standing at org, running along rz. Outside = -Y at rz=0."""
    cu = bpy.data.curves.new(nm("c"), "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = t / 2
    for P in [outer] + holes:
        s = cu.splines.new("POLY"); s.points.add(len(P) - 1); s.use_cyclic_u = True
        for q, p in zip(s.points, P): q.co = (p[0], p[1], 0, 1)
    o = bpy.data.objects.new(nm("pl"), cu); bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v in me.vertices: v.co = Vector((v.co.x, -v.co.z, v.co.y))
    ob = link(bpy.data.objects.new(nm("w"), me)); me.materials.clear(); me.materials.append(mat); ob.location = org; ob.rotation_euler = (0, 0, rz); return ob

def wall(u0, u1, z0, z1, t, mat, wins, org, rz=0.0, glass=None, trim=None, tw=.28, top=None):
    """wins: [(x, z, w, h, kind)]. Makes the wall, glazing set back, and a proud archivolt round each opening."""
    outer = [(u0, z0), (u1, z0)] + (top or [(u1, z1), (u0, z1)]); plate(outer, [arch_pts(*w) for w in wins], t, mat, org, rz)
    c, s = math.cos(rz), math.sin(rz)
    def at(d): return (org[0] + s * d, org[1] - c * d, org[2])     # d metres outward
    for w in wins:
        if glass: plate(arch_pts(w[0], w[1], w[2] - .01, w[3] - .01, w[4]), [], .06, glass, at(-t * .22), rz)
        if trim and w[4] != "flat":
            a = arch_pts(w[0], w[1], w[2], w[3], w[4]); b = arch_pts(w[0], w[1], w[2] + tw * 2, w[3] + tw, w[4]); sp = w[1] + w[3] - (w[2] / 2 if w[4] == "round" else w[2] * .85 if w[4] == "pointed" else w[2] * .2)
            A = [p for p in a if p[1] >= sp - .01] ; B_ = [p for p in b if p[1] >= sp - .01]
            plate(B_ + A[::-1], [], .14, trim, at(t / 2 + .04), rz)

def buttress(x, y, z0, h, w, d, mat, rz=0.0, cap=None):
    """Stepped buttress standing out by d in direction -Y rotated by rz, with a sloped weathering."""
    c, s = math.cos(rz), math.sin(rz)
    P = [(0, z0), (d, z0), (d, z0 + h * .45), (d * .72, z0 + h * .5), (d * .72, z0 + h * .88), (0, z0 + h)]
    o = prism(nm("bu"), [(p[0], p[1]) for p in P], w, mat, (x, y, 0), rx=math.pi / 2, rz=rz - math.pi / 2); return o

def gable_roof(x0, x1, y0, y1, ze, zr, mat, axis="x", ov=.4, ridge=None):
    if axis == "x":
        ym = (y0 + y1) / 2; hw = (y1 - y0) / 2 + ov; L = math.hypot(hw, zr - ze); a = math.atan2(zr - ze, hw)
        for q in (-1, 1): o = box(nm("gr"), x1 - x0, L, .16, ((x0 + x1) / 2, ym + q * hw / 2, (ze + zr) / 2), mat); o.rotation_euler = (-q * a, 0, 0)
        if ridge: bx(x0, x1, ym - .14, ym + .14, zr - .05, zr + .16, ridge)
    else:
        xm = (x0 + x1) / 2; hw = (x1 - x0) / 2 + ov; L = math.hypot(hw, zr - ze); a = math.atan2(zr - ze, hw)
        for q in (-1, 1): o = box(nm("gr"), L, y1 - y0, .16, (xm + q * hw / 2, (y0 + y1) / 2, (ze + zr) / 2), mat); o.rotation_euler = (0, q * a, 0)
        if ridge: bx(xm - .14, xm + .14, y0, y1, zr - .05, zr + .16, ridge)

def shed(x0, x1, ya, za, yb, zb, mat):
    L = math.hypot(yb - ya, zb - za); o = box(nm("sh"), x1 - x0, L, .16, ((x0 + x1) / 2, (ya + yb) / 2, (za + zb) / 2), mat); o.rotation_euler = (math.atan2(zb - za, yb - ya) if yb > ya else -math.atan2(zb - za, ya - yb), 0, 0)

def pyramid(cx, cy, z, hx, hy, h, mat, n=4, rot=0.0, top=0.0):
    bm = bmesh.new(); base = []
    if n == 4: base = [bm.verts.new(p) for p in ((-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0))]
    else: base = [bm.verts.new((hx * math.cos(i * math.tau / n + rot), hy * math.sin(i * math.tau / n + rot), 0)) for i in range(n)]
    a = bm.verts.new((0, 0, h)); m = len(base)
    for i in range(m): bm.faces.new((base[i], base[(i + 1) % m], a))
    return mesh_from_bm(nm("py"), bm, mat, (cx, cy, z))

def corbels(u0, u1, z, mat, org, rz, out=.0, step=.75, h=.35, d=.3):
    c, s = math.cos(rz), math.sin(rz); n = max(2, round((u1 - u0) / step))
    for i in range(n + 1):
        u = u0 + (u1 - u0) * i / n; box(nm("co"), .26, d, h, (org[0] + c * u + s * (out + d / 2), org[1] + s * u - c * (out + d / 2), z - h / 2), mat, rz=rz)
    um = (u0 + u1) / 2; box(nm("cc"), u1 - u0 + .1, d + .22, .26, (org[0] + c * um + s * (out + d / 2), org[1] + s * um - c * (out + d / 2), z + .13), mat, rz=rz)

def shaft(x, y, z, h, r, mat, seg=12):
    lathe(nm("s"), [(r * 1.7, 0), (r * 1.7, r), (r * 1.2, r * 1.6), (r, r * 2.2), (r, h - r * 3.4), (r * 1.25, h - r * 3.2), (r * 1.9, h - r * .8), (r * 1.9, h), (0, h)], mat, (x, y, z), seg=seg)
