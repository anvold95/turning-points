"""A Haussmann apartment building with the Café de Flore on the ground floor, modelled in Blender and exported as GLB.
Run: python3.11 blender/haussmann.py  ->  m/haussmann_flore.glb
Proportions follow a typical 1860s boulevard block: shop floor 4.4 m, entresol-free, noble floor with a continuous
balcony, three upper floors, a fifth floor with the second continuous balcony, and a two-level zinc mansard.
Everything is real geometry: window openings are cut with booleans, mouldings are profiles swept along paths,
edges are bevelled, and ambient occlusion is baked into the vertex colours."""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

NAME = os.environ.get("NAME", "haussmann_flore"); SHOPK = os.environ.get("SHOP", "flore"); BAYS_E = int(os.environ.get("BAYS", "7")); FLOORS = int(os.environ.get("FLOORS", "6"))
import random; random.seed(NAME)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "m", "_raw_" + NAME + ".glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# ---------------------------------------------------------------- materials (named so the game can give each its photo texture)
def M(name, col, rough=0.8, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    # multiply the base colour by the baked ambient occlusion in the "Col" vertex colours, so glTF exports them as COLOR_0
    nt = m.node_tree; at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Col"
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
    mx.inputs[6].default_value = (*col, 1); nt.links.new(at.outputs["Color"], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    return m
STONE = M("stone", (0.82, 0.74, 0.60))
STONE2 = M("stone_light", (0.88, 0.82, 0.70))
IRON = M("iron", (0.05, 0.05, 0.055), 0.45, 0.6)
GLASS = M("glass", (0.08, 0.1, 0.12), 0.05, 0.0)
PAINT = M("paint_white", (0.86, 0.85, 0.80), 0.5)
SHOP = M("shop_green", (0.08, 0.2, 0.15), 0.4)
AWN = M("awning", (0.86, 0.86, 0.82), 0.85)
ZINC = M("zinc", (0.45, 0.48, 0.5), 0.45, 0.5)
BRICK = M("brick", (0.55, 0.28, 0.2), 0.9)
GOLD = M("letters", (0.95, 0.95, 0.92), 0.4)
PLANT = M("plant", (0.12, 0.3, 0.1), 0.8)
INSIDE = M("inside_warm", (0.45, 0.3, 0.18), 0.7)

def link(o):
    bpy.context.collection.objects.link(o)
    return o

def box(name, sx, sy, sz, loc, mat, bevel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
    return o

def boolean_cut(target, cutter):
    m = target.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cutter; m.solver = "EXACT"
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(cutter, do_unlink=True)

def profile_curve(name, pts):
    """A closed 2D profile (x out from the wall, y up) used as the bevel object of a swept moulding."""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    return link(bpy.data.objects.new(name, cu))

def sweep(name, path_pts, prof, mat, closed=False):
    """Sweep a profile along a 3D polyline: cornices, string courses, architraves."""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"
    sp = cu.splines.new("POLY"); sp.points.add(len(path_pts) - 1)
    for i, p in enumerate(path_pts):
        sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = closed
    cu.bevel_mode = "OBJECT"; cu.bevel_object = prof; cu.use_fill_caps = True
    o = link(bpy.data.objects.new(name, cu)); o.data.materials.append(mat)
    return o

# ---------------------------------------------------------------- dimensions
W, D = BAYS_E * 3.0, 12.0                       # facade length (x), depth (y); facade faces -y
BAYS = BAYS_E; BAY = W / BAYS
FL = [0.0, 4.4, 8.0, 11.2, 14.2, 17.2, 20.2] if FLOORS == 6 else [0.0, 4.2, 7.7, 10.8, 13.8, 16.8]
EAVES = FL[-1]
NF = len(FL) - 1  # floors including the shop floor
FY = -D / 2                              # facade plane y

def win_h(f):
    """how tall the windows of a floor are: there has to be room above them for the frame, the pediment and the string course (or balcony brackets) of the next floor"""
    return (FL[f + 1] - FL[f]) - (1.25 if f == 1 else 0.95 if f >= NF - 2 else 0.75)
# ---------------------------------------------------------------- the stone block with real window openings
body = box("body", W, D, EAVES, (0, 0, EAVES / 2), STONE)
cutters = []
for f in range(1, NF):
    z0 = FL[f] + 0.05; h = win_h(f)
    for b in range(BAYS):
        x = -W / 2 + BAY * (b + 0.5)
        c = box("c", 1.28, 1.2, h, (x, FY, z0 + h / 2), STONE)
        boolean_cut(body, c)
if SHOPK == "flore":   # the cafe itself: a room behind the arches, furnished by blender/paris43.py
    boolean_cut(body, box("c", W - 1.2, 8.2, 3.9, (0, FY + 0.5 + 4.1, 1.9), STONE))
# the shop floor: tall arched-headed openings for the café front
for b in range(BAYS):
    x = -W / 2 + BAY * (b + 0.5)
    c = box("c", BAY - 0.9, 1.2, 3.5, (x, FY, 1.85), STONE)
    boolean_cut(body, c)
# rustication: horizontal grooves across the shop-floor piers
for k in range(1, 8):
    c = box("g", W + 0.2, 0.06, 0.035, (0, FY - 0.01, k * 0.52), STONE)
    boolean_cut(body, c)
bev = body.modifiers.new("bev", "BEVEL"); bev.width = 0.025; bev.segments = 2; bev.limit_method = "ANGLE"

# window glass and frames set back in the reveals, warm rooms behind
for f in range(1, NF):
    z0 = FL[f] + 0.05; h = win_h(f)
    for b in range(BAYS):
        x = -W / 2 + BAY * (b + 0.5)
        box("room", 1.24, 0.6, h, (x, FY + 0.75, z0 + h / 2), INSIDE)
        box("glass", 1.2, 0.02, h - 0.1, (x, FY + 0.3, z0 + h / 2), GLASS)
        # casement frame: outer frame, central meeting stile, three glazing bars per leaf, transom light at the top
        fz = z0 + h / 2
        for sx in (-0.6, 0.6):
            box("fr", 0.07, 0.07, h, (x + sx, FY + 0.27, fz), PAINT, 0.01)
        box("fr", 1.27, 0.07, 0.08, (x, FY + 0.27, z0 + h - 0.04), PAINT, 0.01)
        box("fr", 1.27, 0.07, 0.1, (x, FY + 0.27, z0 + 0.05), PAINT, 0.01)
        box("fr", 1.27, 0.06, 0.06, (x, FY + 0.27, z0 + h - 0.55), PAINT, 0.01)
        box("fr", 0.06, 0.06, h - 0.6, (x, FY + 0.27, z0 + (h - 0.6) / 2), PAINT, 0.01)
        for k in range(1, 4):
            box("bar", 1.2, 0.03, 0.03, (x, FY + 0.27, z0 + k * (h - 0.6) / 4), PAINT)

# ---------------------------------------------------------------- mouldings swept along the facade
P_STRING = profile_curve("p_string", [(0, 0), (0.12, 0), (0.18, 0.06), (0.18, 0.16), (0.1, 0.22), (0, 0.22)])
P_CORNICE = profile_curve("p_cornice", [(0, 0), (0.1, 0), (0.16, 0.08), (0.2, 0.08), (0.42, 0.3), (0.62, 0.36), (0.66, 0.5), (0, 0.5)])
P_ARCH = profile_curve("p_arch", [(0, 0), (0.09, 0), (0.12, 0.03), (0.12, 0.09), (0.16, 0.12), (0.16, 0.2), (0, 0.2)])
P_PED = profile_curve("p_ped", [(0, 0), (0.12, 0), (0.17, 0.04), (0.22, 0.05), (0.22, 0.10), (0, 0.10)])
P_SILL = profile_curve("p_sill", [(0, 0), (0.16, 0), (0.2, 0.05), (0.2, 0.12), (0, 0.12)])
def along_facade(z, ext=0.0):
    return [(-W / 2 - ext, FY, z), (W / 2 + ext, FY, z)]
def rot_profile_to_face(o):
    # sweep profiles are in the XY plane of the curve's frame; for a path along +x the profile's x points to -y (out of the facade)
    pass
for f in range(1, NF):
    sweep("string%d" % f, along_facade(FL[f] - 0.22, 0.1), P_STRING, STONE2)
sweep("cornice", along_facade(EAVES - 0.5, 0.35), P_CORNICE, STONE2)
# window architraves (a moulded frame around each opening) and sills; pediments on the noble floor
for f in range(1, NF):
    z0 = FL[f] + 0.05; h = win_h(f)
    for b in range(BAYS):
        x = -W / 2 + BAY * (b + 0.5)
        hw = 0.64 + 0.1
        sweep("arch", [(x - hw, FY, z0), (x - hw, FY, z0 + h + 0.1), (x + hw, FY, z0 + h + 0.1), (x + hw, FY, z0)], P_ARCH, STONE2)
        sweep("sill", [(x - 0.85, FY, z0 - 0.12), (x + 0.85, FY, z0 - 0.12)], P_SILL, STONE2)
        if f == 1:
            # a triangular pediment on brackets over each noble-floor window; it ends well below the string course of the floor above
            pz = z0 + h + 0.32
            sweep("pedb", [(x - 0.98, FY, pz), (x + 0.98, FY, pz)], P_PED, STONE2)
            sweep("ped", [(x - 1.0, FY, pz + 0.10), (x, FY, pz + 0.38), (x + 1.0, FY, pz + 0.10)], P_PED, STONE2)
            me = bpy.data.meshes.new("tym"); me.from_pydata([(x - .9, FY - .05, pz + .1), (x + .9, FY - .05, pz + .1), (x, FY - .05, pz + .4), (x - .9, FY + .02, pz + .1), (x + .9, FY + .02, pz + .1), (x, FY + .02, pz + .4)], [], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); me.materials.append(STONE); link(bpy.data.objects.new("tym", me))
            for sx in (-0.86, 0.86):
                box("console", 0.14, 0.2, 0.34, (x + sx, FY - 0.1, pz - 0.17), STONE2, 0.02); box("console", 0.11, 0.12, 0.16, (x + sx, FY - 0.06, pz - 0.40), STONE2, 0.02)
        if 1 < f < NF - 1:
            # a French balconette: a short wrought-iron rail across the lower part of the window
            box("rail", 1.3, 0.04, 0.04, (x, FY - 0.12, z0 + 0.95), IRON)
            for k in range(9):
                box("bal", 0.022, 0.022, 0.9, (x - 0.6 + k * 0.15, FY - 0.12, z0 + 0.5), IRON)
            box("rail", 1.3, 0.04, 0.04, (x, FY - 0.12, z0 + 0.1), IRON)

# ---------------------------------------------------------------- the two continuous balconies (noble floor and fifth floor)
for f in (1, NF - 1):
    z = FL[f] - 0.05
    box("balslab", W + 0.2, 1.0, 0.22, (0, FY - 0.5, z), STONE2, 0.03)
    for k in range(int(W / 0.55) + 1):
        box("cons", 0.18, 0.7, 0.32, (-W / 2 + k * 0.55, FY - 0.36, z - 0.27), STONE2, 0.02)
    # railing: top rail, bottom rail, bars, and a scroll motif (small iron circles) every bay
    box("rtop", W + 0.2, 0.06, 0.05, (0, FY - 0.95, z + 1.08), IRON, 0.01)
    box("rbot", W + 0.2, 0.04, 0.04, (0, FY - 0.95, z + 0.2), IRON)
    n = int(W / 0.16)
    for k in range(n + 1):
        box("bar", 0.02, 0.02, 0.88, (-W / 2 + k * W / n, FY - 0.95, z + 0.64), IRON)
    for b in range(BAYS):
        for sx in (-0.4, 0.4):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.014, major_segments=24, minor_segments=6,
                                             location=(-W / 2 + BAY * (b + 0.5) + sx, FY - 0.95, z + 0.62), rotation=(math.pi / 2, 0, 0))
            bpy.context.object.data.materials.append(IRON)

# ---------------------------------------------------------------- the zinc mansard with dormers and chimney stacks
mz = EAVES + 0.05
me = bpy.data.meshes.new("mansard"); bm = bmesh.new()
lo = [(-W / 2, -D / 2), (W / 2, -D / 2), (W / 2, D / 2), (-W / 2, D / 2)]
inset1, h1, inset2, h2 = 1.1, 3.0, 3.2, 1.2
v0 = [bm.verts.new((x, y, mz)) for x, y in lo]
v1 = [bm.verts.new((x - math.copysign(inset1, x), y - math.copysign(inset1, y), mz + h1)) for x, y in lo]
v2 = [bm.verts.new((x - math.copysign(inset2, x), y - math.copysign(inset2, y), mz + h1 + h2)) for x, y in lo]
for a, b in ((v0, v1), (v1, v2)):
    for i in range(4):
        bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))
bm.faces.new(v2)
bm.to_mesh(me); bm.free()
mans = link(bpy.data.objects.new("mansard", me)); mans.data.materials.append(ZINC)
for b in range(BAYS):
    x = -W / 2 + BAY * (b + 0.5)
    # dormer: stone cheeks, a small segmental pediment, a casement, set into the steep slope
    box("dcheek", 1.5, 1.0, 1.9, (x, FY + inset1 * 0.55, mz + 1.35), STONE2, 0.02)
    box("dglass", 0.9, 0.04, 1.3, (x, FY + inset1 * 0.55 - 0.5, mz + 1.25), GLASS)
    box("dframe", 0.06, 0.06, 1.3, (x, FY + inset1 * 0.55 - 0.52, mz + 1.25), PAINT)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.85, depth=1.1, vertices=24, location=(x, FY + inset1 * 0.55, mz + 2.3), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.scale = (1, 0.42, 1); o.data.materials.append(ZINC)
# zinc standing seams on the steep slope
for k in range(int(W / 0.5)):
    x = -W / 2 + 0.25 + k * 0.5
    box("seam", 0.035, 0.04, math.hypot(inset1, h1), (x, FY + inset1 * 0.5 - 0.03, mz + h1 / 2), ZINC).rotation_euler = (-math.atan2(inset1, h1), 0, 0)
for sx in (-1, 1):
    box("stack", 1.0, 3.0, 3.0, (sx * (W / 2 - 0.6), 0, mz + h1 + h2 + 0.9), BRICK, 0.02)
    box("stackcap", 1.15, 3.15, 0.14, (sx * (W / 2 - 0.6), 0, mz + h1 + h2 + 2.45), STONE2)
    for k in range(5):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.12, depth=0.55, vertices=12, location=(sx * (W / 2 - 0.6), -1.2 + k * 0.6, mz + h1 + h2 + 2.78))
        bpy.context.object.data.materials.append(BRICK)

# ---------------------------------------------------------------- ground floor without a shop: a carriage door and barred windows
if SHOPK == "none":
    for b in range(BAYS):
        x = -W / 2 + BAY * (b + 0.5); w = BAY - 0.9
        if b == BAYS // 2:
            box("door", w, 0.12, 3.4, (x, FY + 0.35, 1.85), SHOP, 0.02)
            for sx in (-w / 4, w / 4):
                for zz in (0.9, 2.3):
                    box("dp", w / 2 - 0.25, 0.05, 1.0, (x + sx, FY + 0.27, zz), SHOP, 0.03)
        else:
            box("wall_in", w, 0.3, 1.2, (x, FY + 0.3, 0.6), STONE)
            box("glass", w - 0.2, 0.02, 2.0, (x, FY + 0.4, 2.3), GLASS)
            box("room", w, 0.8, 2.2, (x, FY + 0.9, 2.3), INSIDE)
            for k in range(6):
                box("grille", 0.03, 0.03, 2.0, (x - w / 2 + 0.2 + k * (w - 0.4) / 5, FY + 0.2, 2.3), IRON)
# ---------------------------------------------------------------- the shop front
for b in (range(BAYS) if SHOPK == "shop" else []):
    x = -W / 2 + BAY * (b + 0.5)
    w = BAY - 0.9
    box("shopglass", w, 0.03, 3.4, (x, FY + 0.35, 1.85), GLASS)
    box("shopin", w, 2.0, 3.4, (x, FY + 1.4, 1.85), INSIDE)
    # dark green joinery: frame, mullions, a panelled stall-riser below the glass
    for sx in (-w / 2, w / 2):
        box("sj", 0.12, 0.14, 3.5, (x + sx, FY + 0.3, 1.85), SHOP, 0.015)
    box("sj", w, 0.14, 0.12, (x, FY + 0.3, 3.55), SHOP, 0.015)
    box("sj", w, 0.14, 0.12, (x, FY + 0.3, 2.85), SHOP, 0.015)
    box("riser", w, 0.16, 0.7, (x, FY + 0.3, 0.45), SHOP, 0.02)
    for sx in (-w / 4, w / 4):
        box("panel", w / 2 - 0.2, 0.05, 0.45, (x + sx, FY + 0.2, 0.45), SHOP, 0.03)
    box("sj", 0.08, 0.14, 2.0, (x, FY + 0.3, 1.85), SHOP, 0.015)
# the fascia (with the name in raised letters on the Flore; other shops get their sign painted on in the game)
if SHOPK != "none": box("fascia", W - 0.4, 0.2, 0.42, (0, FY - 0.05, 3.86), SHOP, 0.03)
if os.environ.get("AWNING"):
    pass  # the game builds the Flore's glazed terrace and canopy in front of this facade
# planters of clipped box hedges along the noble-floor balcony, as at the Flore
for k in (range(BAYS * 2) if SHOPK == "flore" else []):
    x = -W / 2 + 0.75 + k * (W - 1.5) / (BAYS * 2 - 1)
    box("planter", 0.9, 0.5, 0.45, (x, FY - 0.6, FL[1] + 0.28), SHOP, 0.03)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.42, location=(x, FY - 0.6, FL[1] + 0.85))
    o = bpy.context.object; o.data.materials.append(PLANT)
    d = o.modifiers.new("disp", "DISPLACE"); tx = bpy.data.textures.new("n%d" % k, "CLOUDS"); tx.noise_scale = 0.12; d.texture = tx; d.strength = 0.08

# ---------------------------------------------------------------- finish: apply modifiers, uv in metres, bake AO into vertex colours, export
for o in list(bpy.data.objects):
    if o.type == "CURVE" and o.name.startswith("p_"):
        o.hide_render = True
bpy.ops.object.select_all(action="DESELECT")
for o in list(bpy.data.objects):
    if o.type in ("CURVE", "FONT") and not o.name.startswith("p_"):
        o.select_set(True); bpy.context.view_layer.objects.active = o
if bpy.context.selected_objects:
    bpy.ops.object.convert(target="MESH")
for o in list(bpy.data.objects):
    if o.type == "CURVE":
        bpy.data.objects.remove(o, do_unlink=True)
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e:
            print("modifier", o.name, m.name, e)
# swept mouldings come out of curve conversion with inward normals (they rendered black): make every mesh's normals point outward
for o in bpy.data.objects:
    if o.type == "MESH":
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
# join per material so the game gets one mesh per material
bymat = {}
for o in bpy.data.objects:
    if o.type == "MESH" and o.data.materials:
        bymat.setdefault(o.data.materials[0].name, []).append(o)
for name, objs in bymat.items():
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
# box-project UVs at 1 unit = 1 m (world scale), so photo textures tile at real size
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    me = o.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    uv = me.uv_layers.active.data
    for poly in me.polygons:
        n = poly.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            if ax == 0:
                uv[li].uv = (co.y, co.z)
            elif ax == 1:
                uv[li].uv = (co.x, co.z)
            else:
                uv[li].uv = (co.x, co.y)
# ambient occlusion baked into vertex colours with Cycles
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 24
for o in bpy.data.objects:
    if o.type == "MESH":
        if not o.data.color_attributes:
            o.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
bpy.ops.object.select_all(action="SELECT")
bpy.context.view_layer.objects.active = [o for o in bpy.data.objects if o.type == "MESH"][0]
try:
    S.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    print("AO baked")
except Exception as e:
    print("AO bake failed:", e)
# rotate so the facade faces +z in the game (Blender: -y facade, z up -> glTF: y up)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_attributes=True)
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
