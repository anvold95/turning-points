import bpy, bmesh, math, random
from mathutils import Matrix, Vector
def lion(name, mat, detail=.034):
    """A recumbent lead lion, facing +y, belly on z=0, about 2.9 long; one watertight sculpted mesh."""
    bm = bmesh.new()
    def E(x, y, z, a, b, c, rx=0, rz=0, seg=20):
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, "Z") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Diagonal((a, b, c, 1)); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1, matrix=M)
    def T(P, seg=12):                       # a tapering limb through points (x,y,z,r)
        for p, q in zip(P, P[1:]):
            n = max(2, int((Vector(q[:3]) - Vector(p[:3])).length / (min(p[3], q[3]) * .35)))
            for i in range(n + 1): t = i / n; r = p[3] + (q[3] - p[3]) * t; E(*[p[k] + (q[k] - p[k]) * t for k in range(3)], r, r, r, seg=seg)
    T([(0, -.95, .42, .36), (0, -.4, .47, .33), (0, .15, .52, .36), (0, .5, .62, .40)], 20)          # rump, waist, ribs, chest
    E(0, .62, .5, .36, .30, .42); E(0, .55, .95, .30, .34, .36)                                      # breast and neck
    for s in (-1, 1):
        E(s * .34, -.82, .40, .19, .42, .36, rx=-.25); T([(s * .40, -.62, .16, .13), (s * .44, -.15, .10, .10), (s * .44, .02, .09, .115)]); E(s * .44, .06, .085, .13, .17, .085)   # haunch, hind foot
        T([(s * .30, .42, .42, .19), (s * .33, .30, .16, .14), (s * .32, .70, .12, .125), (s * .31, 1.10, .105, .115)]); E(s * .31, 1.18, .10, .145, .19, .10)                            # shoulder, forearm, paw
        for k in (-1, 0, 1): E(s * .31 + k * .08, 1.31, .085, .048, .075, .07, seg=10)
    T([(0, -1.25, .30, .10), (.20, -1.38, .12, .065), (.52, -1.18, .07, .05), (.62, -.80, .07, .05)]); E(.62, -.68, .08, .085, .15, .08)                                               # tail round the haunch
    # head: skull, brow, long muzzle, cheeks, jaw, ears
    hy, hz = .86, 1.22
    E(0, hy, hz, .235, .27, .23); E(0, hy + .17, hz + .075, .17, .12, .085); E(0, hy + .30, hz - .055, .125, .19, .10); E(0, hy + .43, hz - .025, .075, .06, .055); E(0, hy + .27, hz - .175, .095, .15, .055)
    for s in (-1, 1):
        E(s * .075, hy + .39, hz - .095, .075, .085, .07); E(s * .13, hy + .15, hz - .05, .09, .12, .10); E(s * .20, hy - .02, hz + .215, .075, .045, .085)
        E(s * .095, hy + .245, hz + .085, .06, .035, .028, rz=-s * .3)
    # the mane: three rings of thick locks, swept back and down
    random.seed(4)
    for ring, (yy, R, L, n) in enumerate([(hy - .03, .27, .22, 17), (hy - .19, .35, .30, 19), (hy - .36, .40, .34, 19)]):
        for i in range(n):
            t = (i + .5 * (ring % 2)) / n * math.tau; c, s = math.cos(t), math.sin(t); r = R * (1 + (.18 if s < 0 else 0)); x, z = c * r, hz - .06 - ring * .10 + s * r * (.95 if s > 0 else 1.25); l = L * random.uniform(.85, 1.15)
            T([(x * .82, yy + .04, z, .085), (x * 1.08, yy - l * .35, z - l * .30, .075), (x * 1.13, yy - l * .60, z - l * .95, .032)], 8)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = detail * .5; m = o.modifiers.new("s", "SMOOTH"); m.factor = .5; m.iterations = 1
    for q in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=q.name)
    # eyes, nostrils and the parting of the lips are cut after smoothing
    for v in o.data.vertices:
        p = v.co
        for s in (-1, 1):
            d = (p - Vector((s * .098, hy + .235, hz + .035))).length
            if d < .05: p.y -= (.05 - d) * .95
            d = (p - Vector((s * .032, hy + .49, hz - .03))).length
            if d < .026: p.y -= (.026 - d) * .8
        if p.y > hy + .24 and abs(p.z - (hz - .142)) < .022: p.y -= .035 * (1 - abs(p.z - (hz - .142)) / .022)
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = min(1, 5200 / max(1, len(o.data.polygons))); bpy.ops.object.modifier_apply(modifier="d")
    for f in o.data.polygons: f.use_smooth = True
    o.data.materials.clear(); o.data.materials.append(mat); print("lion", len(o.data.polygons)); return o
