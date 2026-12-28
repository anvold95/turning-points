"""One room in "Your school", as an architect's model that somebody lives in. Units are the game's (a person is 1.45). z up; windows on x = 0, the sun comes through them.
python3.11 blender/room.py still OUT.png W H SAMPLES [cam]     a picture (Cycles)
python3.11 blender/room.py bake  OUTDIR LIGHT_SAMPLES          the light, computed once, for the page room.html"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
MODE = sys.argv[1]; random.seed(11); PI = math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context
# ---------------------------------------------------------------- materials, in world coordinates so that everything keeps its scale
MT = {}
FINE = MODE == 'still'
def mat(name, col, kind="plain", axis=0, rough=.85, s=1.0, col2=None, metal=0.0, trans=0.0, bump=.25):
    if name in MT: return MT[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links; b = N["Principled BSDF"]; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; MT[name] = m
    try: b.inputs["Specular IOR Level"].default_value = .35
    except Exception: pass
    g = N.new("ShaderNodeNewGeometry"); oi = N.new("ShaderNodeObjectInfo")
    def mapn(sc, rnd=0):
        q = N.new("ShaderNodeMapping"); q.inputs["Scale"].default_value = sc
        if rnd:
            cx = N.new("ShaderNodeCombineXYZ"); mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = 37.0; L.new(oi.outputs["Random"], mu.inputs[0]); [L.new(mu.outputs[0], cx.inputs[i]) for i in range(3)]; ad = N.new("ShaderNodeVectorMath"); L.new(g.outputs["Position"], ad.inputs[0]); L.new(cx.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], q.inputs["Vector"])
        else: L.new(g.outputs["Position"], q.inputs["Vector"])
        return q
    def noise(sc, det=4, rgh=.55, rnd=0, dist=0):
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1; n.inputs["Detail"].default_value = det; n.inputs["Roughness"].default_value = rgh; n.inputs["Distortion"].default_value = dist; L.new(mapn(sc, rnd).outputs[0], n.inputs["Vector"]); return n.outputs["Fac"]
    def ramp(f, stops):
        r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1) if len(c) == 3 else c
        L.new(f, r.inputs[0]); return r.outputs[0]
    def mul(a, c, f=1.0, mode="MULTIPLY"):
        x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = mode; x.inputs[0].default_value = f; L.new(a, x.inputs[6]); (L.new(c, x.inputs[7]) if hasattr(c, "links") else setattr(x.inputs[7], "default_value", (*c, 1))); return x.outputs[2]
    k = [c * .80 for c in col]; hi = [min(1, c * 1.10) for c in col]; out = None; h = None
    if kind == "lime":      # limewash: brushed clouds, a few trowel marks, fine sand
        a = noise((1.3, 1.3, 1.3), 6, .62, 0, .6); c = noise((60, 60, 60), 3, .7); d = noise((5, 5, 1.6), 4, .6, 0, 1.2); out = mul(ramp(a, [(.32, [q * .90 for q in col]), (.66, hi)]), ramp(d, [(.35, (.93, .925, .91)), (.62, (1, 1, 1))])); out = mul(out, ramp(c, [(.35, (.90, .895, .88)), (.55, (1, 1, 1))])); h = c
    elif kind == "wood":    # long grain along the axis, and knots
        lo = 1.1 * s; hi_ = 26 * s; sc = [hi_, hi_, hi_]; sc[axis] = lo; a = noise(sc, 5, .6, 1, 1.0); sc2 = [90 * s] * 3; sc2[axis] = 4; f = noise(sc2, 3, .6, 1); c2 = col2 or [col[0] * .66, col[1] * .55, col[2] * .42]
        out = mul(ramp(a, [(.30, c2), (.47, col), (.75, hi)]), ramp(f, [(.35, (.86, .82, .76)), (.6, (1, 1, 1))])); v = N.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 1; ks = [7.5, 7.5, 7.5]; ks[axis] = 1.9; L.new(mapn(ks, 1).outputs[0], v.inputs["Vector"]); out = mul(out, ramp(v.outputs["Distance"], [(.0, (.22, .11, .05)), (.10, (.34, .19, .10)), (.17, (.80, .68, .52)), (.26, (1, 1, 1))])); h = f
    elif kind == "ply":     # birch: broad flames across a pale sheet
        sc = [9 * s] * 3; sc[axis] = 1.0; a = noise(sc, 3, .5, 1, 2.2); f = noise((120, 120, 120), 2, .6); out = mul(ramp(a, [(.34, [col[0] * .84, col[1] * .76, col[2] * .64]), (.50, col), (.68, hi)]), ramp(f, [(.34, (.92, .90, .86)), (.55, (1, 1, 1))])); h = f
    elif kind == "edge":    # the end of a sheet of plywood: thin layers
        w = N.new("ShaderNodeTexWave"); w.bands_direction = "XYZ"[axis]; w.inputs["Scale"].default_value = 26; L.new(g.outputs["Position"], w.inputs["Vector"]); w.inputs["Distortion"].default_value = .4; out = ramp(w.outputs["Fac"], [(.42, [col[0] * .52, col[1] * .40, col[2] * .28]), (.58, col)])
    elif kind == "tile":    # square tiles, each a shade of its own, a thin pale joint
        bk = N.new("ShaderNodeTexBrick"); bk.offset = 0; bk.squash = 1; bk.inputs["Scale"].default_value = 1; bk.inputs["Brick Width"].default_value = s; bk.inputs["Row Height"].default_value = s; bk.inputs["Mortar Size"].default_value = .0042; bk.inputs["Mortar Smooth"].default_value = .15; bk.inputs["Bias"].default_value = 0; bk.inputs["Color1"].default_value = (*[q * .86 for q in col], 1); bk.inputs["Color2"].default_value = (*[q * 1.14 for q in col], 1); bk.inputs["Mortar"].default_value = (*(col2 or (.62, .58, .48)), 1); L.new(mapn((1, 1, 1)).outputs[0], bk.inputs["Vector"]); a = noise((3, 3, 3), 6, .6, 0, .5); f = noise((160, 160, 160), 2, .7); out = mul(mul(bk.outputs["Color"], ramp(a, [(.3, (.84, .84, .82)), (.65, (1.0, 1.0, 1.0))])), ramp(f, [(.32, (.86, .86, .84)), (.52, (1, 1, 1))]))
    elif kind == "cloth":
        a = noise((240, 240, 240) if FINE else (14, 14, 14), 2, .6); c = noise((3, 3, 3), 3, .5); out = mul(ramp(a, [(.35, [q * .84 for q in col]), (.6, col)]), ramp(c, [(.3, (.92, .92, .92)), (.7, (1, 1, 1))])); h = a
    elif kind == "paint":   # painted by hand on wood
        sc = [34, 34, 34]; sc[axis] = 2; a = noise(sc, 3, .6, 1); f = noise((90, 90, 90), 2, .6); out = mul(ramp(a, [(.3, [q * .86 for q in col]), (.6, col)]), ramp(f, [(.32, (.90, .90, .90)), (.5, (1, 1, 1))])); h = a
    elif kind == "clay":
        a = noise((4, 4, 14), 4, .6, 1); f = noise((130, 130, 130) if FINE else (9, 9, 9), 2, .7); out = mul(ramp(a, [(.3, k), (.7, hi)]), ramp(f, [(.32, (.92, .92, .92)), (.55, (1, 1, 1))])); h = f
    else: f = noise((110, 110, 110) if FINE else (8, 8, 8), 2, .6); out = mul(ramp(f, [(.3, [q * .92 for q in col]), (.6, col)]), (1, 1, 1))
    L.new(out, b.inputs["Base Color"])
    if h is not None and bump and MODE == "still": bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .004; L.new(h, bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    if trans: tr = N.new("ShaderNodeBsdfTranslucent"); L.new(out, tr.inputs["Color"]); mx = N.new("ShaderNodeMixShader"); mx.inputs[0].default_value = trans; L.new(b.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N["Material Output"].inputs["Surface"])
    return m
LIME = mat("lime", (.80, .765, .70), "lime"); FLO = mat("floor", (.15, .235, .175), "tile", s=.40, rough=.42, col2=(.55, .53, .44)); OAK = mat("oak", (.40, .235, .12), "wood", 0, .5, 1.0); OAKY = mat("oak_y", (.40, .235, .12), "wood", 1, .5, 1.0)
SPX = mat("spruce_x", (.80, .62, .40), "wood", 0); SPY = mat("spruce_y", (.80, .62, .40), "wood", 1); SPZ = mat("spruce_z", (.80, .62, .40), "wood", 2); PLX = mat("ply_x", (.80, .62, .41), "ply", 0); PLY_ = mat("ply_y", (.80, .62, .41), "ply", 1); PLZ = mat("ply_z", (.80, .62, .41), "ply", 2); PED = mat("ply_edge", (.80, .60, .38), "edge", 2)
OX = mat("oxblood", (.33, .035, .03), "paint", 0, .5); BOT = mat("bottle", (.03, .115, .075), "paint", 0, .45); LINEN = mat("linen", (.86, .82, .73), "cloth", trans=.45); SAIL = mat("sail", (.86, .77, .60), "cloth", trans=.35); STEEL = mat("steel", (.55, .55, .54), "plain", rough=.32, metal=.85); BLK = mat("black", (.022, .022, .022), "plain", rough=.5); BRS = mat("brass", (.62, .40, .13), "plain", rough=.35, metal=.8); TERRA = mat("terra", (.52, .21, .10), "clay"); SLIP = mat("slip", (.035, .025, .022), "clay", rough=.4); LEM = mat("lemon", (.86, .60, .05), "plain", rough=.55); LEAF = mat("leaf", (.10, .17, .06), "cloth", trans=.25); PAGE = mat("page", (.84, .79, .66), "cloth"); BLUE = mat("blue", (.035, .10, .30), "cloth"); GRN = mat("green", (.05, .19, .10), "cloth"); RED = mat("red", (.50, .06, .035), "cloth"); OCH = mat("ochre", (.70, .40, .09), "cloth"); RUGA = mat("rug_a", (.66, .50, .30), "cloth"); RUGB = mat("rug_b", (.22, .055, .05), "cloth"); WHI = mat("white", (.80, .78, .73), "plain", rough=.4); CER = mat("ceramic", (.70, .70, .66), "plain", rough=.3)
GRP = {}
def reg(o, g): GRP.setdefault(g, []).append(o); return o
def mesh(V, F, m, g, smooth=False, bev=0, seg=2, solid=0):
    me = bpy.data.meshes.new("m"); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new("o", me); S.collection.objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if solid: q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = solid; q.offset = 0
    if bev: q = o.modifiers.new("b", "BEVEL"); q.width = bev; q.segments = seg; q.limit_method = "ANGLE"
    return reg(o, g)
def box(x0, x1, y0, y1, z0, z1, m, g="furn", bev=.004): V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; return mesh(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, g, bev=bev)
def lathe(P, m, at=(0, 0, 0), n=40, g="small", a0=0): V = []; F = []; k = len(P); [V.extend([(at[0] + r * math.cos(i / n * 2 * PI + a0), at[1] + r * math.sin(i / n * 2 * PI + a0), at[2] + z) for r, z in P]) for i in range(n)]; [F.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + j + 1, i * k + j + 1)) for i in range(n) for j in range(k - 1)]; o = mesh(V, F, m, g, True); b_ = bmesh.new(); b_.from_mesh(o.data); bmesh.ops.remove_doubles(b_, verts=b_.verts, dist=1e-6); bmesh.ops.recalc_face_normals(b_, faces=b_.faces); b_.to_mesh(o.data); b_.free(); return o
def tube(P, r, m, g="small", n=8):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; sp = cu.splines.new("POLY"); sp.points.add(len(P) - 1); [setattr(sp.points[i], "co", (*p, 1)) for i, p in enumerate(P)]; cu.bevel_depth = r; cu.bevel_resolution = max(1, n // 4); cu.use_fill_caps = True; o = bpy.data.objects.new("t", cu); S.collection.objects.link(o); C.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new("t", me); S.collection.objects.link(q); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); return reg(q, g)
def place(os_, M):
    for o in os_: o.matrix_world = M @ o.matrix_world
def rec(g, f): a = len(GRP.get(g, [])); f(); return GRP[g][a:]
X, Y, H = 5.6, 4.6, 2.62; T = .26
# ---------------------------------------------------------------- the shell. North wall (y = Y) has the opening to the next room, the west wall (x = 0) two tall windows
def wall_x(x, y0, y1, holes, g="walls"):       # a wall along y, holes = (a, b, z0, z1)
    c = y0
    for a, b, z0, z1 in holes: box(x - T, x, c, a, 0, H + .21, LIME, g, 0); z0 > 0 and box(x - T, x, a, b, 0, z0, LIME, g, 0); box(x - T, x, a, b, z1, H + .21, LIME, g, 0); c = b
    box(x - T, x, c, y1, 0, H + .21, LIME, g, 0)
W = [(.75, 1.75, .30, 2.18), (2.55, 3.55, .30, 2.18)]; Y2 = Y + T + 2.7
wall_x(0, -T, Y2 + T, W + [(Y + T + .75, Y + T + 1.75, .30, 2.18)]); box(X, X + T, -T, Y2 + T, 0, H + .21, LIME, "walls", 0); box(-.03, X + .03, -T, 0, 0, H + .21, LIME, "walls", 0); D0, D1, DH = 1.55, 3.35, 2.12
box(-.03, D0, Y, Y + T, 0, H + .21, LIME, "walls", 0); box(D1, X + .03, Y, Y + T, 0, H + .21, LIME, "walls", 0); box(D0, D1, Y, Y + T, DH, H, LIME, "walls", 0); box(-.03, X + .03, Y2, Y2 + T, 0, H + .21, LIME, "walls", 0)
box(-.03, X + .03, -.03, Y + .02, -.1, 0, FLO, "floor", 0); [box(i * .16, i * .16 + .158, Y + .02, Y2, -.1, .004, OAKY, "floor", .0015) for i in range(int(X / .16))]; box(D0, D1, Y + .005, Y + .045, -.02, .010, BRS, "small", .001)
box(-.03, X + .03, -.03, Y2 + .03, H + .20, H + .24, PLY_, "ceil", 0); [box(0, X, y - .042, y + .042, H, H + .20, SPX, "ceil", 0) for y in [.22 + i * .46 for i in range(17)]]; [box(x - .002, x + .002, 0, Y2, H + .197, H + .201, BLK, "ceil", 0) for x in (1.4, 2.8, 4.2)]
SK = .075; [box(*q, 0, SK, WHI, "furn", .003) for q in ((.0, .014, 0, Y), (X - .014, X, 0, Y), (0, D0, Y - .014, Y), (D1, X, Y - .014, Y))]
def window(y0, y1, z0, z1, x=-.16):
    f = .055; d = .07; [box(x, x + d, *q, SPZ, "furn") for q in ((y0, y0 + f, z0, z1), (y1 - f, y1, z0, z1))]; [box(x, x + d, y0 + f, y1 - f, *q, SPY, "furn") for q in ((z0, z0 + f), (z1 - f, z1))]; ym = (y0 + y1) / 2; box(x + .012, x + d + .012, ym - .042, ym + .042, z0 + f, z1 - f, SPZ, "furn"); box(x + .02, x + d - .02, y0 + f, y1 - f, z0 + .50, z0 + .535, SPY, "furn"); box(-T - .05, .055, y0 - .03, y1 + .03, z0 - .032, z0, PLY_, "furn")
    tube([(x + d + .012, ym, z0 + .92), (x + d + .045, ym, z0 + .92), (x + d + .045, ym - .012, z0 + .90), (x + d + .045, ym - .012, z0 + .80)], .009, STEEL)
    for i in range(int((y1 - y0) / .085)): tube([(-T - .03, y0 + .05 + i * .085, z0), (-T - .03, y0 + .05 + i * .085, z0 + .52)], .007, BLK, "small", 6)
    tube([(-T - .03, y0, z0 + .52), (-T - .03, y1, z0 + .52)], .012, BLK)
for w in W: window(*w)
window(Y + T + .75, Y + T + 1.75, .30, 2.18)
def curtain(y0, y1, top, bot, x=.07):
    n = 90; V = []; F = []; m_ = 14
    for i in range(n + 1):
        u = i / n; a = u * 2 * PI * 6.5
        for j in range(m_ + 1): v = j / m_; V.append((x + math.sin(a + .5 * math.sin(v * 3)) * (.018 + .022 * v) + .01 * math.sin(a * .37 + 2), y0 + (y1 - y0) * u * (1 - .10 * math.sin(v * PI)), top + (bot - top) * v))
    F = [(i * (m_ + 1) + j, (i + 1) * (m_ + 1) + j, (i + 1) * (m_ + 1) + j + 1, i * (m_ + 1) + j + 1) for i in range(n) for j in range(m_)]; mesh(V, F, LINEN, "cloth", True)
tube([(.07, .45, 2.34), (.07, 3.95, 2.34)], .010, BLK); [tube([(0, y, 2.34), (.07, y, 2.34)], .008, BLK) for y in (.47, 2.15, 3.93)]; curtain(1.80, 2.12, 2.33, .03); curtain(3.60, 3.90, 2.33, .03); curtain(.48, .72, 2.33, .03)
# ---------------------------------------------------------------- a table of birch ply, with what you brought home on it
tx, ty, TH = 2.75, 1.45, .63
def table():
    box(-.95, .95, -.45, .45, TH - .034, TH, PLX, "furn", .003); [box(*q, TH - .031, TH - .003, PED, "furn", 0) for q in ((-.9515, .9515, -.4515, -.449), (-.9515, .9515, .449, .4515), (-.9515, -.949, -.4515, .4515), (.949, .9515, -.4515, .4515))]
    for s in (-1, 1): box(s * .68 - .016, s * .68 + .016, -.36, .36, 0, TH - .034, PLZ, "furn", .002); [box(s * .68 - .0168, s * .68 + .0168, q * .3595 - .002, q * .3595 + .002, .01, TH - .04, PED, "furn", 0) for q in (-1, 1)]
    box(-.68, .68, -.014, .014, .20, .40, PLX, "furn", .002)
place(rec("furn", table), Matrix.Translation((tx, ty, 0)) @ Matrix.Rotation(.10, 4, "Z"))
def chair(x, y, a, c=OX):
    def f():
        w, d, h = .20, .19, .37
        for s in (-1, 1): box(s * w - .014, s * w + .014, -d, d, h - .13, h - .012, PLY_, "furn", .002); box(s * (w + .024) - .012, s * (w + .024) + .012, -d + .01, -d + .055, 0, h - .012, SPZ, "furn", .002); q = box(-.012, .012, -.0225, .0225, 0, .80, SPZ, "furn", .002); q.matrix_world = Matrix.Translation((s * (w + .024), d - .03, 0)) @ Matrix.Rotation(-.13, 4, "X"); [lathe([(.0, 0), (.005, 0), (.005, .0015), (0, .002)], BLK, (0, 0, 0), 10).__setattr__("matrix_world", Matrix.Translation((s * (w + .0365), yy, zz)) @ Matrix.Rotation(s * PI / 2, 4, "Y")) for yy, zz in ((-d + .032, h - .04), (-d + .032, h - .10), (d - .0, h - .04), (d + .005, h - .10))]
        box(-w - .035, w + .035, -d - .02, .000, h - .012, h + .006, c, "furn", .003); box(-w - .035, w + .035, .003, d - .02, h - .012, h + .006, c, "furn", .003); q = box(-w - .036, w + .036, -.008, .008, -.075, .075, c, "furn", .003); q.matrix_world = Matrix.Translation((0, d + .040, .70)) @ Matrix.Rotation(-.13, 4, "X")
    a0 = len(GRP["small"]); o = rec("furn", f); place(o + GRP["small"][a0:], Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, "Z"))
chair(3.42, 2.42, -.35); chair(2.35, .58, PI + .2); chair(4.35, 3.75, -.75, BOT)
def book(x, y, z, a, m, w=.17, l=.235, t=.034, g="small"):
    def f(): box(-w / 2, w / 2, -l / 2, l / 2, 0, .004, m, g, .001); box(-w / 2, w / 2, -l / 2, l / 2, t - .004, t, m, g, .001); box(-w / 2 - .003, -w / 2 + .003, -l / 2, l / 2, 0, t, m, g, .001); box(-w / 2 + .004, w / 2 - .006, -l / 2 + .006, l / 2 - .006, .004, t - .004, PAGE, g, 0)
    place(rec(g, f), Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z"))
z = TH
for m, a, t in ((GRN, .3, .042), (RED, .12, .030), (BLUE, .55, .036)): book(tx - .62, ty + .10, z, a, m, t=t); z += t
def openbook():
    for s in (-1, 1):
        V = []; n = 12
        for i in range(n + 1): u = i / n; V += [(s * u * .17, -.12, .004 + .024 * math.sin(min(1, u * 1.25) * PI) * (1 - .3 * u) + .004), (s * u * .17, .12, .004 + .024 * math.sin(min(1, u * 1.25) * PI) * (1 - .3 * u) + .004)]
        mesh(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], PAGE, "small", True, solid=.004); [box(s * .02 + (0 if s > 0 else -.11), s * .02 + (.11 if s > 0 else 0), -.09 + k * .016, -.0875 + k * .016, .0315, .0322, BLK, "small", 0) for k in range(0)]
    box(-.18, .18, -.125, .125, 0, .005, OX, "small", .001)
place(rec("small", openbook), Matrix.Translation((tx + .02, ty - .12, TH)) @ Matrix.Rotation(-.2, 4, "Z"))
lathe([(0, .004), (.10, .004), (.135, .030), (.155, .062), (.150, .062), (.128, .034), (.095, .012), (0, .012)], CER, (tx + .50, ty + .12, TH)); [lathe([(r * .036 / .036, zz) for r, zz in ((0, -.046), (.012, -.042), (.027, -.026), (.035, 0), (.027, .026), (.012, .042), (0, .046))], LEM, (0, 0, 0), 18).__setattr__("matrix_world", Matrix.Translation((tx + .50 + x, ty + .12 + y, TH + zz)) @ Matrix.Rotation(a, 4, "X") @ Matrix.Rotation(a * 2, 4, "Z")) for x, y, zz, a in ((-.05, .02, .052, 1.3), (.045, .035, .054, 1.8), (.01, -.055, .053, 1.1), (.005, .005, .098, 1.5))]
lathe([(0, 0), (.042, 0), (.045, .006), (.045, .16), (.038, .195), (.016, .225), (.015, .27), (.018, .272), (.018, .285), (0, .285)], mat("glassy", (.10, .24, .17), "plain", rough=.08), (tx + .27, ty + .24, TH))
[box(-.055, .055, -.075, .075, 0, .0008, PAGE, "small", 0).__setattr__("matrix_world", Matrix.Translation((tx - .22 + i * .05, ty + .27 - i * .02, TH + .001 + i * .001)) @ Matrix.Rotation(.3 + i * .5, 4, "Z")) for i in range(3)]
# ---------------------------------------------------------------- a long low shelf on the right-hand wall
def shelf(x, y0, y1, h=.72, d=.30):
    box(x - d, x, y0, y1, h - .022, h, PLY_, "furn", .002); box(x - d, x, y0, y1, .05, .072, PLY_, "furn", .002); box(x - d, x, y0, y1, h * .52, h * .52 + .02, PLY_, "furn", .002); n = 5; [box(x - d, x, y0 + (y1 - y0) * i / n - .011, y0 + (y1 - y0) * i / n + .011, 0, h - .022, PLZ, "furn", .002) for i in range(n + 1)]; box(x - .012, x, y0, y1, .05, h, PLZ, "furn", 0); box(x - d - .0015, x - d + .001, y0, y1, h - .020, h - .002, PED, "furn", 0)
shelf(X, 2.0, 4.45); cols = [BLUE, GRN, RED, OCH, PAGE, OX, BLK, BOT]
for lv, (a, b) in ((.074, (2.03, 2.46)), (.396, (2.52, 2.94)), (.396, (3.50, 3.86)), (.074, (3.02, 3.40)), (.074, (3.99, 4.40)), (.396, (2.03, 2.25))):
    y = a
    while y < b - .04:
        t = random.uniform(.018, .042); h = random.uniform(.17, .245); d = random.uniform(.13, .17); m = random.choice(cols); q = [box(X - .29, X - .29 + d, y, y + t, lv, lv + h, m, "small", .003), box(X - .288, X - .292 + d, y + .003, y + t - .003, lv + h - .001, lv + h + .0005, PAGE, "small", 0)]; y += t + .0015
AM = [(0, 0), (.055, 0), (.060, .012), (.034, .035), (.070, .10), (.125, .22), (.130, .30), (.095, .375), (.045, .415), (.038, .475), (.062, .505), (.066, .520), (.050, .520), (.030, .480), (0, .47)]
lathe(AM, TERRA, (X - .16, 4.05, .72)); lathe([(.1262, .215), (.1318, .235), (.1335, .295), (.1290, .312)], SLIP, (X - .16, 4.05, .72)); lathe([(.0462, .412), (.0395, .44), (.0392, .474), (.0625, .505)], SLIP, (X - .16, 4.05, .72)); lathe([(.0555, -.0005), (.0608, .012), (.036, .034)], SLIP, (X - .16, 4.05, .72))
for s in (-1, 1): tube([(X - .16, 4.05 + s * y, .72 + zz) for y, zz in ((.036, .455), (.075, .475), (.112, .455), (.122, .40), (.112, .345))], .011, SLIP, "small", 12)
lathe([(0, 0), (.080, 0), (.105, .15), (.112, .155), (.112, .175), (.100, .175), (.095, .15), (0, .145)], TERRA, (X - .16, 2.28, .72)); random.seed(4)
for i in range(11):         # an olive branch in a pot
    a = random.random() * 6.28; l = random.uniform(.30, .62); lean = random.uniform(.10, .32); P = [(X - .16 + math.cos(a) * lean * u ** 1.4, 2.28 + math.sin(a) * lean * u ** 1.4, .86 + l * u) for u in (0, .25, .5, .75, 1)]; tube(P, .0035, OAK, "small", 6)
    for k in range(15):
        u = .25 + k / 15 * .75; j = min(3, int(u * 4)); f = u * 4 - j; p = Vector(P[j]).lerp(Vector(P[j + 1]), f); b = random.random() * 6.28; L_ = random.uniform(.045, .075); w = L_ * .15; dr = Vector((math.cos(b), math.sin(b), random.uniform(.1, .9))).normalized(); sd = dr.cross(Vector((0, 0, 1))).normalized() * w; n_ = Vector((0, 0, .004)); mesh([p, p + dr * L_ * .5 + sd - n_, p + dr * L_, p + dr * L_ * .5 - sd - n_], [(0, 1, 2), (0, 2, 3)], LEAF, "small")
# an astrolabe on a stand
def astro(): lathe([(0, -.004), (.085, -.004), (.095, -.007), (.095, .007), (.085, .004), (0, .004)], BRS, n=48); lathe([(.052, .004), (.056, .009), (.060, .004)], BRS, n=40); [tube([(-.075 * math.cos(a), -.075 * math.sin(a), .008), (.075 * math.cos(a), .075 * math.sin(a), .008)], .0025, BRS, "small", 6) for a in (.4, 1.5)]; tube([(0, .095, 0), (.012, .108, 0), (0, .12, 0), (-.012, .108, 0), (0, .095, 0)], .003, BRS, "small", 6)
place(rec("small", astro), Matrix.Translation((X - .13, 3.20, .72 + .11)) @ Matrix.Rotation(-PI / 2 + .25, 4, "Y") @ Matrix.Rotation(-PI / 2, 4, "Z")); box(X - .19, X - .08, 3.14, 3.26, .72, .745, OAK, "small", .003)
# ---------------------------------------------------------------- the wings of Ibn Firnas, under the beams
def wings():
    for s in (-1, 1):
        def pt(u, v): r = 1.28 * u; return Vector((s * (.10 + r), .20 - .34 * u * u - v * (.62 - .34 * u) * (.35 + .65 * math.sin(min(1, u * 1.15 + .12) * PI * .62)), .20 * math.sin(u * 2.1) - .055 * math.sin(v * PI) - .10 * v * u))
        n, m_ = 22, 8; V = [pt(i / n, j / m_) for i in range(n + 1) for j in range(m_ + 1)]; mesh(V, [(i * (m_ + 1) + j, (i + 1) * (m_ + 1) + j, (i + 1) * (m_ + 1) + j + 1, i * (m_ + 1) + j + 1) for i in range(n) for j in range(m_)], SAIL, "cloth", True)
        tube([pt(i / 20, 0) + Vector((0, 0, .006)) for i in range(21)], .013, SPX, "small", 10)
        for u in (.02, .2, .38, .56, .74, .9): tube([pt(u, j / 10) + Vector((0, 0, .010)) for j in range(11)], .0065, SPY, "small", 8)
        for row, (v0, L_, k) in enumerate(((.70, .40, 17), (.42, .30, 15), (.16, .22, 13))):
            for i in range(k):
                u = .04 + (i + row * .33) / k * .93; p = pt(u, v0) + Vector((0, 0, -.010 - row * .010 - (i % 2) * .003)); a = s * (.06 + .62 * u) + random.uniform(-.07, .07); fw = Vector((math.sin(a), -math.cos(a), -.06 - .05 * u)).normalized(); sd = Vector((math.cos(a), math.sin(a), 0)); w = .046 * (1 - .25 * u) * random.uniform(.92, 1.08); l = L_ * (1.08 - .30 * u) * random.uniform(.95, 1.05); n2 = 9; V = []
                for q in range(n2 + 1): t = q / n2; wd_ = w * min(1, .35 + t * 3.2) * (1 - max(0, (t - .72) / .28) ** 2.2); c = p + fw * l * t + Vector((0, 0, -.17 * t * t * l)); V += [c - sd * wd_, c + Vector((0, 0, .006 * (1 - t))), c + sd * wd_ * .8]
                mesh(V, [f for q in range(n2) for f in ((3 * q, 3 * q + 1, 3 * q + 4, 3 * q + 3), (3 * q + 1, 3 * q + 2, 3 * q + 5, 3 * q + 4))], PAGE if (i * 7 + row) % 6 else SAIL, "cloth", True); tube([p + fw * l * t + Vector((0, 0, -.17 * t * t * l - .001)) for t in (0, .3, .6, .93)], .0019, OAK, "cloth", 4)
    box(-.11, .11, -.30, .24, -.03, .018, SPY, "small", .006); [tube([(x, .02, .015), (x * .6, .06, .10), (x, .14, .015)], .008, OX, "small", 8) for x in (-.07, .07)]
MW = Matrix.Translation((2.45, 3.30, 2.06)) @ Matrix.Rotation(-.42, 4, "Z") @ Matrix.Rotation(-.16, 4, "X") @ Matrix.Rotation(.07, 4, "Y"); a0 = len(GRP["small"]); o = rec("cloth", wings); place(o + GRP["small"][a0:], MW)
for x, y in ((-.09, .2), (.09, .2), (-1.0, -.02), (1.0, -.02)): p = MW @ Vector((x, y, .02 + (.17 if abs(x) > .5 else 0))); tube([p, (p.x, p.y, H + .02)], .0022, BLK, "small", 4)
# ---------------------------------------------------------------- lamp, cable, switch, pictures
def lamp(x, y, z, m, r=.19): lathe([(.018, .13), (.028, .13), (.034, .10), (r, 0), (r + .003, -.004), (r - .004, -.002), (.030, .092), (.018, .12)], m, (x, y, z), 48); lathe([(0, .02), (.022, .025), (.030, .045), (.022, .07), (0, .08)], WHI, (x, y, z), 20); tube([(x, y, z + .13), (x, y, H + .02)], .0035, BLK, "small", 6); hx, hy = X - .3, y + .5; tube([(x + (hx - x) * u, y + (hy - y) * u, H - .02 - .26 * math.sin(u * PI)) for u in [i / 20 for i in range(21)]], .0035, BLK, "small", 6)
lamp(tx + .10, ty + .02, 1.36, OX); box(X - .008, X, 1.55, 1.62, 1.0, 1.07, WHI, "small", .002); box(X - .013, X - .007, 1.572, 1.598, 1.02, 1.05, WHI, "small", .002); box(X - .008, X, 1.55, 1.62, .22, .29, WHI, "small", .002)
def frame(y, z, w, h, F): box(X - .018, X, y - w / 2, y + w / 2, z - h / 2, z + h / 2, SPZ, "small", .002); box(X - .0195, X - .017, y - w / 2 + .02, y + w / 2 - .02, z - h / 2 + .02, z + h / 2 - .02, PAGE, "small", 0); F(y, z)
def circ(y, z, r, m, t=.0205): o = lathe([(0, 0), (r, 0), (r, .0008), (0, .001)], m, (0, 0, 0), 40); o.matrix_world = Matrix.Translation((X - t, y, z)) @ Matrix.Rotation(-PI / 2, 4, "Y")
frame(3.30, 1.52, .50, .66, lambda y, z: (circ(y, z + .06, .15, OX), circ(y + .06, z - .10, .09, BLUE, .0215), box(X - .0212, X - .020, y - .17, y + .17, z - .235, z - .225, BLK, "small", 0)))
# ---------------------------------------------------------------- the next room: a rug, bricks, a small red car
rx, ry = 2.45, Y + T + 1.35
for i in range(9):
    for j in range(6):
        x = rx - .81 + i * .18; y = ry - .54 + j * .18; m = [RUGA, RUGB][(i + j) % 2]; q = [RUGB, RUGA][(i + j) % 2]; mesh([(x, y, .012), (x + .18, y, .012), (x + .18, y + .18, .012)], [(0, 1, 2)], m, "small"); mesh([(x, y, .012), (x + .18, y + .18, .012), (x, y + .18, .012)], [(0, 1, 2)], q, "small")
box(rx - .83, rx + .83, ry - .56, ry + .56, .004, .0115, RUGA, "small", 0)
def car(x, y, a, m):
    def f():
        V = []; P = [(-.15, .028, .050, .055), (-.12, .040, .040, .078), (-.03, .045, .036, .080), (.02, .043, .036, .066), (.12, .032, .038, .060), (.165, .016, .046, .052)]
        for x_, w, z0, z1 in P: V += [(x_, -w, z0), (x_, w, z0), (x_, w * .72, z1), (x_, -w * .72, z1)]
        F = [(4 * i + k, 4 * i + 4 + k, 4 * i + 4 + (k + 1) % 4, 4 * i + (k + 1) % 4) for i in range(5) for k in range(4)] + [(3, 2, 1, 0), (20, 21, 22, 23)]; mesh(V, F, m, "small", False, .006, 3)
        for wx in (-.095, .10):
            for s in (-1, 1): [lathe(p, mm, (0, 0, 0), 28).__setattr__("matrix_world", Matrix.Translation((wx, s * .062, .034)) @ Matrix.Rotation(PI / 2, 4, "X")) for p, mm in (([(0, -.011), (.030, -.011), (.034, -.006), (.034, .006), (.030, .011), (0, .011)], BLK), ([(0, -.0125), (.014, -.0125), (.014, .0125), (0, .0125)], BRS))]; tube([(wx, -.06, .034), (wx, .06, .034)], .004, STEEL, "small", 6)
        lathe([(0, .02), (.014, .012), (.018, 0), (.014, -.012), (0, -.02)], SPZ, (-.045, 0, .092), 16); o = lathe([(0, 0), (.012, 0), (.012, .001), (0, .001)], WHI, (.06, 0, .0665), 20)
    place(rec("small", f), Matrix.Translation((x, y, .012)) @ Matrix.Rotation(a, 4, "Z"))
car(2.95, Y + T + .72, -2.5, OX); random.seed(9)
for x, y, z, a, m, s in ((1.95, 5.62, 0, .2, OCH, .085), (2.06, 5.60, 0, .5, BLUE, .085), (2.0, 5.615, .085, .1, RED, .085), (2.22, 5.75, 0, .9, SPZ, .085), (2.0, 5.61, .17, .7, GRN, .085)): q = box(-s / 2, s / 2, -s / 2, s / 2, 0, s, m, "small", .003); q.matrix_world = Matrix.Translation((x, y, .012 + z)) @ Matrix.Rotation(a, 4, "Z")
def bench(): box(.02, X - .1, Y2 - .34, Y2, .30, .33, PLX, "furn", .002); [box(x, x + .02, Y2 - .33, Y2, 0, .30, PLZ, "furn", .002) for x in (.05, 1.2, 2.4, 3.6, 4.8)]; box(.9, 1.65, Y2 - .33, Y2 - .02, .33, .41, OCH, "small", .03)
bench()
lamp(2.2, Y + T + 1.4, 1.75, BLK, .15)
# ---------------------------------------------------------------- Socrates has come to look at the wings
def figure(f, x, y, a, h, clip=None, t=10):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in old]; arm = [o for o in new if o.type == "ARMATURE"][0]
    acts = {q.name.split("|")[-1].split(".")[0].split("_")[0].lower(): q for q in bpy.data.actions}
    if clip and arm.animation_data:
        for tr in arm.animation_data.nla_tracks: tr.mute = True
        c = [q for q in bpy.data.actions if clip in q.name.lower()]
        if c: arm.animation_data.action = c[0]; S.frame_set(t)
    C.view_layer.update(); dg = C.evaluated_depsgraph_get(); out = []
    for o in new:
        if o.type != "MESH" or o.name.startswith("Ico"): continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q = bpy.data.objects.new("fig", me); q.matrix_world = o.matrix_world.copy(); S.collection.objects.link(q); out.append(q)
    for o in new: bpy.data.objects.remove(o)
    zs = [(q.matrix_world @ v.co) for q in out for v in q.data.vertices]; z0 = min(v.z for v in zs); z1 = max(v.z for v in zs); cx = sum(v.x for v in zs) / len(zs); cy = sum(v.y for v in zs) / len(zs); k = h / (z1 - z0)
    for q in out:
        q.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, -z0)) @ q.matrix_world
        for m in q.data.materials:
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED": [m.node_tree.links.remove(l) for i in ("Metallic", "Roughness", "Normal") for l in list(n.inputs[i].links)]; n.inputs["Metallic"].default_value = 0; n.inputs["Roughness"].default_value = .8
        reg(q, "fig")
S.frame_set(1); figure("/tmp/rm/soc.glb", 1.42, 3.42, .9, 1.45, "idle", 12)
# ---------------------------------------------------------------- the light: one hard sun, a pale sky, and what comes back from the walls
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 21; sun.angle = .0075; sun.color = (1, .87, .68); so = bpy.data.objects.new("sun", sun); S.collection.objects.link(so); so.rotation_euler = Vector((-1, -.42, .62)).to_track_quat("Z", "Y").to_euler()
wd = bpy.data.worlds.new("w"); S.world = wd; wd.use_nodes = True; wd.node_tree.nodes["Background"].inputs[0].default_value = (.70, .84, 1, 1); wd.node_tree.nodes["Background"].inputs[1].default_value = 2.0
for y, sy, x in ((1.25, 1.0, -T - .3), (3.05, 1.0, -T - .3), (Y + T + 1.25, 1.0, -T - .3)):
    a = bpy.data.lights.new("p", "AREA"); a.shape = "RECTANGLE"; a.size = sy; a.size_y = 1.9; a.energy = 60; a.color = (.80, .90, 1); o = bpy.data.objects.new("p", a); S.collection.objects.link(o); o.location = (x, y, 1.24); o.rotation_euler = (0, -PI / 2, 0); o.visible_camera = False
S.render.engine = "CYCLES"; cy_ = S.cycles; cy_.device = "CPU"; cy_.max_bounces = 10; cy_.diffuse_bounces = 7; cy_.transmission_bounces = 4; cy_.sample_clamp_indirect = 6; cy_.caustics_reflective = cy_.caustics_refractive = False; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = 1.0
if MODE == "still":
    # what stands outside
    ov = mesh([(-9, -14, -5), (-9, 22, -5), (-9, 22, 8), (-9, -14, 8)], [(0, 1, 2, 3)], mat("out", (.8, .8, .8)), "out"); m = ov.data.materials[0]; m.node_tree.nodes.clear(); e = m.node_tree.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (.78, .88, 1, 1); e.inputs[1].default_value = 3.2; q = m.node_tree.nodes.new("ShaderNodeOutputMaterial"); m.node_tree.links.new(e.outputs[0], q.inputs[0]); ov.visible_shadow = ov.visible_diffuse = False
    out, w, h, n = sys.argv[2], *map(int, sys.argv[3:6]); cams = {"a": ((5.35, .22, 1.22), (1.95, 4.1, 1.0), 21), "b": ((.75, .55, 1.15), (4.6, 3.6, .85), 24), "w": ((3.6, 1.4, .9), (2.3, 3.4, 2.0), 30), "c": ((4.6, 3.9, 1.2), (1.6, 1.6, .9), 26)}; p, l, f = cams[sys.argv[6] if len(sys.argv) > 6 else "a"]
    ca = bpy.data.cameras.new("c"); ca.lens = f; ca.sensor_width = 36; ca.sensor_fit = "VERTICAL" if h > w else "HORIZONTAL"; co = bpy.data.objects.new("c", ca); S.collection.objects.link(co); co.location = p; co.rotation_euler = (Vector(l) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); S.camera = co; S.render.resolution_x = w; S.render.resolution_y = h; cy_.samples = n; cy_.use_denoising = True; cy_.denoiser = "OPENIMAGEDENOISE"; S.render.filepath = out; bpy.ops.render.render(write_still=True)
else: exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "room_bake.py")).read())
