# (runs inside room.py) every group becomes one mesh with one sheet of colour and one sheet of light
import numpy as np, time
OUT = sys.argv[2]; LS = int(sys.argv[3]); QK = float(sys.argv[4]) if len(sys.argv) > 4 else 1; ONLY = sys.argv[5].split(",") if len(sys.argv) > 5 else None; os.makedirs(OUT, exist_ok=True)
GL = {"steel": .75, "brass": .62, "glassy": .55, "black": .16, "oxblood": .13, "bottle": .15, "ceramic": .26, "white": .12, "slip": .24, "lemon": .10, "oak": .10, "oak_y": .10}
RES = {"floor": (4096, 2048, 1), "walls": (4096, 2048, .7), "ceil": (4096, 2048, 1), "furn": (4096, 2048, 2), "small": (2048, 2048, 7), "cloth": (2048, 2048, 2), "fig": (2048, 1024, 1.2)}
dg = C.evaluated_depsgraph_get(); J = {}
for g, L in GRP.items():
    if g == "out": continue
    bm = bmesh.new(); mats = []; ca = bm.loops.layers.color.new("gloss"); uv0 = bm.loops.layers.uv.new("src"); C.view_layer.update()
    for o in L:
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.transform(o.matrix_world); flip = o.matrix_world.determinant() < 0; idx = []
        for m in me.materials: (m not in mats) and mats.append(m); idx.append(mats.index(m))
        n0 = len(bm.faces); su = me.uv_layers.active; suv = [tuple(d.uv) for d in su.data] if su else None; b2 = [p.loop_start for p in me.polygons]; sm = [p.use_smooth for p in me.polygons]; mi = [p.material_index for p in me.polygons]
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        t = bmesh.new(); t.from_mesh(me); t.verts.ensure_lookup_table(); vs = [bm.verts.new(v.co) for v in t.verts]
        for i, f in enumerate(t.faces):
            try: nf = bm.faces.new([vs[v.index] for v in f.verts][:: -1 if flip else 1])
            except ValueError: continue
            nf.smooth = sm[i]; nf.material_index = idx[mi[i]] if idx else 0; k = GL.get(mats[nf.material_index].name, 0) if mats else 0; fl = list(nf.loops)[:: -1 if flip else 1]
            for j, l in enumerate(fl): l[ca] = (k, k, k, 1); l[uv0].uv = suv[b2[i] + j] if suv else (0, 0)
        t.free()
    if g in ("walls", "ceil", "floor"):     # nobody sees the outside of the house
        ol = bm.faces.layers.int.new("out"); kill = []
        for f in bm.faces:
            c = f.calc_center_median()
            if c.x < -T + .003 or c.x > X + .02 or c.y < -.02 or c.y > Y2 + .02 or (g == "walls" and (c.z > H + .205 or c.z < .001)) or (g != "ceil" and c.z < -.004) or (g == "ceil" and c.z > H + .205): kill.append(f)
        # (they stay while the light is computed, or it would get in between the walls)
        for f in kill: f[ol] = 1
    bm.normal_update(); me = bpy.data.meshes.new(g); bm.to_mesh(me); bm.free(); [me.materials.append(m) for m in mats]; o = bpy.data.objects.new("rm_" + g, me); S.collection.objects.link(o); J[g] = o
for g, L in GRP.items(): [bpy.data.objects.remove(o) for o in L]
for m in bpy.data.materials:                # the figure's own picture keeps its own coordinates
    if m.use_nodes:
        for n in list(m.node_tree.nodes):
            if n.type == "TEX_IMAGE" and not n.inputs["Vector"].links: u = m.node_tree.nodes.new("ShaderNodeUVMap"); u.uv_map = "src"; m.node_tree.links.new(u.outputs[0], n.inputs["Vector"])
def only(o): bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); C.view_layer.objects.active = o
tri = 0
def hid(o):
    b = bmesh.from_edit_mesh(o.data); l = b.faces.layers.int.get("out")
    if l:
        for f in b.faces: f.select = f[l] == 0
        bmesh.update_edit_mesh(o.data)
def hid2(o):
    a = o.data.attributes.get("out")
    if a:
        u = o.data.uv_layers["bake"].data
        for p in o.data.polygons:
            if a.data[p.index].value:
                for i in p.loop_indices: u[i].uv = (-2, -2)
for g, o in J.items():
    only(o); l = o.data.uv_layers.new(name="bake"); o.data.uv_layers.active = l; l.active_render = True; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); hid(o); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0016 if g in ("small", "furn") else .002, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT"); hid2(o); tri += sum(len(p.vertices) - 2 for p in o.data.polygons)
print("TRIS", tri, flush=True)
def denoise(a):
    S.use_nodes = True; T_ = S.node_tree; T_.nodes.clear(); h, w = a.shape[:2]; im = bpy.data.images.new("dn", w, h, float_buffer=True, alpha=False); im.colorspace_settings.name = "Linear Rec.709"; b = np.ones((h, w, 4), np.float32); b[..., :3] = a; im.pixels.foreach_set(b.ravel()); im.update(); n = T_.nodes.new("CompositorNodeImage"); n.image = im; d = T_.nodes.new("CompositorNodeDenoise"); d.use_hdr = True; v = T_.nodes.new("CompositorNodeComposite"); T_.links.new(n.outputs[0], d.inputs[0]); T_.links.new(d.outputs[0], v.inputs[0]); r = S.render; r.resolution_x, r.resolution_y = w, h; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"; f = OUT + "/_dn.exr"; r.filepath = f; r.use_compositing = True
    if not S.camera: c = bpy.data.objects.new("dc", bpy.data.cameras.new("dc")); S.collection.objects.link(c); S.camera = c
    bpy.ops.render.render(write_still=True); q = bpy.data.images.load(f, check_existing=False); q.colorspace_settings.name = "Non-Color"; o_ = np.empty(w * h * 4, np.float32); q.pixels.foreach_get(o_); bpy.data.images.remove(q); bpy.data.images.remove(im); S.use_nodes = False; return o_.reshape(h, w, 4)[..., :3]
def fill(a, ok):            # what has no value borrows it from its neighbours, near ones first
    A = [(a * ok[..., None], ok.astype(np.float32))]
    while A[-1][0].shape[0] > 1: q, w = A[-1]; h = q.shape[0] // 2; A.append((q.reshape(h, 2, h, 2, 3).sum((1, 3)), w.reshape(h, 2, h, 2).sum((1, 3)))); q, w = A[-1]; n = np.maximum(w, 1e-9); A[-1] = (q / n[..., None] * np.minimum(w, 1)[..., None], np.minimum(w, 1))
    c = A[-1][0] / np.maximum(A[-1][1], 1e-9)[..., None]
    for q, w in A[-2::-1]: c = c.repeat(2, 0).repeat(2, 1); c = q + c * (1 - w)[..., None]
    return c.astype(np.float32)
def bake(o, kind, res, smp, filt):
    im = bpy.data.images.new("b", res, res, float_buffer=True, alpha=False); im.colorspace_settings.name = "Linear Rec.709"; ns = []
    for m in o.data.materials: n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = im; m.node_tree.nodes.active = n; ns.append((m, n))
    only(o); S.cycles.samples = smp; S.render.bake.margin = max(4, res // 256); S.render.bake.margin_type = "EXTEND"; bpy.ops.object.bake(type=kind, pass_filter=filt, **({} if kind != "DIFFUSE" else {})); a = np.empty(res * res * 4, np.float32); im.pixels.foreach_get(a); [m.node_tree.nodes.remove(n) for m, n in ns]; bpy.data.images.remove(im); return a.reshape(res, res, 4)[..., :3].copy()
from PIL import Image
def save(a, f): Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + .5).astype(np.uint8)).save(f)
srgb = lambda a: np.where(a < .0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - .055)
EXPORT = '''only(list(J.values())[0]); bpy.ops.object.select_all(action="SELECT")
for o in list(bpy.context.selected_objects):
    if not o.name.startswith("rm_"): o.select_set(False)
bpy.ops.export_scene.gltf(filepath=OUT + "/room.glb", use_selection=True, export_materials="NONE", export_yup=True, export_normals=True, export_texcoords=True) if "export_vertex_color" not in bpy.ops.export_scene.gltf.get_rna_type().properties else bpy.ops.export_scene.gltf(filepath=OUT + "/room.glb", use_selection=True, export_materials="PLACEHOLDER", export_yup=True, export_vertex_color="ACTIVE", export_all_vertex_colors=True)'''
# a figure is all curves: its light is kept in its points, where there are no seams, and evened out between neighbours
def verts(o, smp):
    me = o.data; ca = me.color_attributes.new("lit", "FLOAT_COLOR", "POINT"); me.color_attributes.active_color = ca; only(o); S.cycles.samples = smp; S.render.bake.target = "VERTEX_COLORS"; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}); S.render.bake.target = "IMAGE_TEXTURES"; n = len(me.vertices); a = np.empty(n * 4, np.float32); ca.data.foreach_get("color", a); a = a.reshape(n, 4)[:, :3]; e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
    raw = a.copy()
    co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); _, gi = np.unique(np.round(co.reshape(-1, 3) * 3000).astype(np.int64), axis=0, return_inverse=True); gi = gi.ravel(); gn = np.bincount(gi)[:, None]
    def weld(a): t = np.zeros((len(gn), 3)); np.add.at(t, gi, a); return (t / gn)[gi]
    def sm(a): b = a.copy(); w = np.ones(n); np.add.at(b, e[:, 0], a[e[:, 1]]); np.add.at(b, e[:, 1], a[e[:, 0]]); np.add.at(w, e[:, 0], 1); np.add.at(w, e[:, 1], 1); return weld(b / w[:, None])
    out = raw.copy(); q = raw
    for it in range(1, 29):
        q = sm(q)
        for ch, m in ((2, 5), (1, 10), (0, 28)):
            if it == m: out[:, ch] = q[:, ch]
    a = out
    return a
if "fig" in J:
    a = verts(J["fig"], 700); me = J["fig"].data; q = np.sqrt(np.clip(a, 0, None) / (np.clip(a, 0, None) + 1)); L_ = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", L_); gl = me.color_attributes["gloss"]; b = np.ones((len(me.loops), 4), np.float32); b[:, :3] = q[L_]; gl.data.foreach_set("color", b.ravel()); me.color_attributes.remove(me.color_attributes["lit"]); print("FIG", len(me.vertices), float(np.median(a)), flush=True); [im.save(filepath=OUT + "/fig_src%d.png" % i) for i, im in enumerate(bpy.data.images) if im.size[0] >= 1024 and "socrates" in im.name]
exec(EXPORT)
for g, o in J.items():
    if g == "fig": continue
    if ONLY and g not in ONLY: continue
    cr, lr, k = RES[g]; cr = int(cr * QK); lr = int(lr * QK); t = time.time()
    if g == "cloth": a = bake(o, "COMBINED", lr, int(LS * k), {"DIRECT", "INDIRECT", "DIFFUSE", "TRANSMISSION", "EMIT"}); a = denoise(fill(a, a.sum(2) > 1e-5)); save(np.sqrt(a / (a + 1)), OUT + "/cloth_l.png")
    else:
        c = bake(o, "DIFFUSE", cr, 3, {"COLOR"}); save(srgb(fill(c, c.sum(2) > 1e-5)), f"{OUT}/{g}_c.png"); a = bake(o, "DIFFUSE", lr, int(LS * k), {"DIRECT", "INDIRECT"}); a = denoise(fill(a, a.sum(2) > 2e-4)); save(np.sqrt(np.clip(a, 0, None) / (np.clip(a, 0, None) + 1)), f"{OUT}/{g}_l.png")
    print("BAKED", g, round(time.time() - t), "s", "light", float(np.percentile(a, 50)), float(np.percentile(a, 99.5)), flush=True)
