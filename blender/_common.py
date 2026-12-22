"""Shared Blender helpers for the landmark generators: named materials (AO baked into vertex colours), primitives, lathe and
fluted shafts, and finish(): apply modifiers, recalc normals, join per material, metre-scale box UVs, bake AO, export GLB."""
import bpy, bmesh, math, os
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene


def M(name, col, rough=0.8, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    nt = m.node_tree; at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Col"
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
    mx.inputs[6].default_value = (*col, 1); nt.links.new(at.outputs["Color"], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    return m


def link(o):
    bpy.context.collection.objects.link(o)
    return o


def mesh_from_bm(name, bm, mat, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.data.materials.append(mat)
    return o


def box(name, sx, sy, sz, loc, mat, bevel=0.0, rz=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    o = mesh_from_bm(name, bm, mat, loc); o.rotation_euler[2] = rz
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
    return o


def lathe(name, prof, mat, loc, seg=32):
    """prof: [(r, z), ...] bottom to top; revolved around z."""
    bm = bmesh.new(); rings = []
    for (r, z) in prof:
        ring = [bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in [i / seg * math.tau for i in range(seg)]]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if prof[-1][0] > 0:
        bm.faces.new(rings[-1])
    return mesh_from_bm(name, bm, mat, loc)


def fluted_shaft(name, h, r0, r1, flutes, mat, loc, seg=60, rings=8, depth=0.045, entasis=0.012):
    """A Doric shaft: tapering from r0 to r1 with a slight swelling (entasis), sharp arrises between concave flutes."""
    bm = bmesh.new(); R = []
    for k in range(rings + 1):
        t = k / rings; z = t * h
        rr = r0 + (r1 - r0) * t + entasis * math.sin(math.pi * t) * r0
        ring = []
        for i in range(seg):
            a = i / seg * math.tau
            f = (a / math.tau * flutes) % 1.0
            rad = rr * (1 - depth * math.sin(math.pi * f))
            ring.append(bm.verts.new((rad * math.cos(a), rad * math.sin(a), z)))
        R.append(ring)
    for a, b in zip(R, R[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(R[-1]); bm.faces.new(list(reversed(R[0])))
    return mesh_from_bm(name, bm, mat, loc)


def prism(name, pts, depth, mat, loc, rx=math.pi / 2, rz=0.0):
    """Extrude a 2D polygon (x, y) by depth along local z, then rotate (default: stands upright in the xz plane)."""
    bm = bmesh.new(); a = [bm.verts.new((x, y, -depth / 2)) for x, y in pts]; b = [bm.verts.new((x, y, depth / 2)) for x, y in pts]
    bm.faces.new(list(reversed(a))); bm.faces.new(b)
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
    o = mesh_from_bm(name, bm, mat, loc); o.rotation_euler = (rx, 0, rz)
    return o


def finish(OUT, samples=24):
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers):
            try:
                bpy.ops.object.modifier_apply(modifier=m.name)
            except Exception as e:
                print("modifier", o.name, m.name, e)
    # bake rotations/locations into the meshes so joins keep them
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for o in bpy.data.objects:
        if o.type == "MESH":
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    bymat = {}
    for o in bpy.data.objects:
        if o.type == "MESH" and o.data.materials:
            bymat.setdefault(o.data.materials[0].name, []).append(o)
    for name, objs in bymat.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join(); objs[0].name = name
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        me = o.data
        if not me.uv_layers:
            me.uv_layers.new(name="UVMap")
        uv = me.uv_layers.active.data
        for poly in me.polygons:
            n = poly.normal; ax = max(range(3), key=lambda i: abs(n[i]))
            for li in poly.loop_indices:
                co = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
                uv[li].uv = (co.y, co.z) if ax == 0 else (co.x, co.z) if ax == 1 else (co.x, co.y)
    S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = samples
    for o in bpy.data.objects:
        if o.type == "MESH" and not o.data.color_attributes:
            o.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = [o for o in bpy.data.objects if o.type == "MESH"][0]
    try:
        S.render.bake.target = "VERTEX_COLORS"
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS"); print("AO baked")
    except Exception as e:
        print("AO bake failed:", e)
    # vertex AO on big flat boxes spreads the black of a buried corner over the whole face: keep it as a gentle shade only
    lo = float(os.environ.get("AOMIN", "0.62"))
    import numpy as np
    for o in bpy.data.objects:
        if o.type == "MESH" and o.data.color_attributes:
            c = o.data.color_attributes[0]; v = np.empty(len(c.data) * 4, "f"); c.data.foreach_get("color", v); v = v.reshape(-1, 4)
            v[:, :3] = lo + (1 - lo) * np.sqrt(np.clip(v[:, :3], 0, 1)); c.data.foreach_set("color", v.ravel())
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_attributes=True)
    print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
