"""Painterly trees for the Mediterranean eras: a branching trunk skeleton, foliage as big lumpy clumps at the branch
ends (the way Ghibli backgrounds paint trees: masses with a lit top and a cool, dark underside). AO is baked into the
vertex colours by finish(), so each clump gets its own shadowed core.
T=plane  Oriental plane tree (Platanus orientalis), the shade tree of the Agora: broad, high crown, mottled trunk
T=olive  olive: short gnarled leaning trunk, wide low crown of silver-green
T=pine   Aleppo pine: tall leaning trunk with umbrella clumps
Origin at the trunk foot; about 9-11 m high for the plane."""
import os, math, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import *
import bmesh
from mathutils import Vector, Matrix

T = os.environ.get("T", "plane"); V = int(os.environ.get("V", "1"))
OUT = os.environ.get("OUT", f"m/_raw_tree_{T}{V}.glb")
random.seed(hash((T, V)) & 0xffff)
P = {"plane": dict(bark=(0.34, 0.3, 0.22), leaf=(0.07, 0.17, 0.045), h=4.0, r=0.42, lev=3, spread=1.25, clump=1.9, lean=0.08, up=0.55, n=3),
     "olive": dict(bark=(0.2, 0.17, 0.13), leaf=(0.16, 0.22, 0.12), h=1.5, r=0.34, lev=3, spread=1.3, clump=1.35, lean=0.4, up=0.3, n=3),
     "pine": dict(bark=(0.24, 0.13, 0.08), leaf=(0.05, 0.13, 0.06), h=6.0, r=0.36, lev=2, spread=0.9, clump=1.9, lean=0.22, up=0.6, n=3)}[T]
BARK = M("bark", P["bark"], 0.95); LEAF = M("leaf", P["leaf"], 0.9)
bm_bark = bmesh.new(); tips = []

def limb(p0, p1, r0, r1, seg=8):
    """A tapered cylinder between two points, appended to the bark mesh."""
    d = p1 - p0; L = d.length; q = d.normalized().to_track_quat("Z", "Y")
    ret = bmesh.ops.create_cone(bm_bark, cap_ends=False, segments=seg, radius1=r0, radius2=r1, depth=L)
    mat = Matrix.Translation(p0 + d / 2) @ q.to_matrix().to_4x4()
    bmesh.ops.transform(bm_bark, matrix=mat, verts=ret["verts"])

def grow(p, d, L, r, lev):
    # a slightly wandering branch in three pieces
    q = p.copy(); dd = d.copy()
    for k in range(3):
        dd = (dd + Vector((random.uniform(-.25, .25), random.uniform(-.25, .25), random.uniform(-.1, .15)))).normalized()
        n = q + dd * (L / 3); rr = r * (1 - 0.08 * (k + 1)); limb(q, n, r * (1 - 0.08 * k), rr); q = n
    if lev == 0:
        tips.append((q, r)); return
    for i in range(P["n"] if lev > 1 else 2):
        a = random.uniform(0, 2 * math.pi) + i * 2 * math.pi / P["n"]
        side = Vector((math.cos(a), math.sin(a), 0)) * P["spread"]
        nd = (dd * 0.6 + side + Vector((0, 0, P["up"]))).normalized()
        grow(q, nd, L * random.uniform(0.62, 0.8), rr * 0.74, lev - 1)
    if lev <= 2 and random.random() < 0.6: tips.append((q, r))

# trunk: flared foot, then the branching
la = random.uniform(0, 6.28)
base = Vector((math.cos(la) * P["lean"], math.sin(la) * P["lean"], 1)).normalized()
limb(Vector((0, 0, -0.2)), Vector((0, 0, 0.5)), P["r"] * 1.6, P["r"] * 1.05, 10)
grow(Vector((0, 0, 0.45)), base, P["h"], P["r"], P["lev"])
for f in bm_bark.faces: f.smooth = True
me = bpy.data.meshes.new("bark"); bm_bark.to_mesh(me); ob = bpy.data.objects.new("bark", me); bpy.context.collection.objects.link(ob); ob.data.materials.append(BARK)

# foliage clumps: lumpy icospheres, flattened, with a displacement for the irregular painted silhouette
tex = bpy.data.textures.new("lumps", "CLOUDS"); tex.noise_scale = 0.55
bm_l = bmesh.new()
for (q, r) in tips:
    for j in range(3 if T == "plane" else 2 if T == "olive" else 3):
        c = P["clump"] * random.uniform(0.7, 1.15)
        off = Vector((random.uniform(-.5, .5), random.uniform(-.5, .5), random.uniform(0, .45))) * c
        ret = bmesh.ops.create_icosphere(bm_l, subdivisions=2, radius=c)
        sq = (0.62 if T != "pine" else 0.42)
        mat = Matrix.Translation(q + off) @ Matrix.Diagonal((1.0, 1.0, sq, 1.0))
        bmesh.ops.transform(bm_l, matrix=mat, verts=ret["verts"])
for f in bm_l.faces: f.smooth = True
me = bpy.data.meshes.new("leaf"); bm_l.to_mesh(me); lf = bpy.data.objects.new("leaf", me); bpy.context.collection.objects.link(lf); lf.data.materials.append(LEAF)
dm = lf.modifiers.new("lump", "DISPLACE"); dm.texture = tex; dm.strength = 0.55; dm.mid_level = 0.5
sm = lf.modifiers.new("smooth", "SMOOTH"); sm.iterations = 4; sm.factor = 0.6
# the mottled plane-tree bark: pale patches as a second bark tone is left to the painted shader
finish(OUT)
