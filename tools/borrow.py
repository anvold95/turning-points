"""A new Meshy body with the moves of one we have.   python3 tools/borrow.py NAME SOURCE   (meshy_output/NAME.rigged.glb + walking.glb; SOURCE in blender/src)
-> blender/src/cit_NAME.json + img, then tools/pack.mjs makes m/cit_NAME.glb"""
import sys, os, json, base64, shutil, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H); sys.path.insert(0, H)
import glb2m; from glbio import acc, tracks; from retarget import rig, retarget
n, src = sys.argv[1:3]; N = "cit_" + n; W = f"{R}/meshy_output/{n}"
glb2m.main(W + ".rigged.glb", N, [("walk", W + ".walking.glb")])
j = json.load(open(f"{R}/m/{N}.json")); s = json.load(open(f"{R}/blender/src/{src}.json")); sb = base64.b64decode(s["buffers"][0]["uri"].split(",")[1]); out = bytearray(base64.b64decode(j["buffers"][0]["uri"].split(",")[1]))
def push(a, typ):
    a = np.ascontiguousarray(a, np.float32)
    while len(out) % 4: out.append(0)
    j["bufferViews"].append({"buffer": 0, "byteOffset": len(out), "byteLength": a.nbytes}); out.extend(a.tobytes()); d = {"bufferView": len(j["bufferViews"]) - 1, "componentType": 5126, "count": len(a), "type": typ}
    if typ == "SCALAR": d["min"] = [float(a.min())]; d["max"] = [float(a.max())]
    j["accessors"].append(d); return len(j["accessors"]) - 1
SR, TR = rig(s), rig(j); nid = {x.get("name"): i for i, x in enumerate(j["nodes"])}; hs = np.array(next(x for x in s["nodes"] if x.get("name") == "Hips")["translation"]); ht = np.array(j["nodes"][nid["Hips"]]["translation"]); k = ht[1] / hs[1]
CUT = {"angry": 170, "cheer": 150}
for ai, A in enumerate(s["animations"]):
    if A["name"] == "walk": continue
    T = tracks(s, sb, ai); t = max((v[0] for v in T.values()), key=len)[:CUT.get(A["name"], 10 ** 9)]; m = len(t); rot = {}
    for (b, p), (tt, v) in T.items():
        if p != "rotation": continue
        q = np.stack([np.interp(t, tt, v[:, i]) for i in range(4)], 1) if len(tt) != m or not np.allclose(tt[:m], t) else v[:m]; rot[b] = q / np.linalg.norm(q, axis=1, keepdims=True)
    G = retarget(SR, TR, rot, m); ti = push(t, "SCALAR"); a = {"name": A["name"], "channels": [], "samplers": []}
    def ch(b, path, v, typ): a["samplers"].append({"input": ti, "output": push(v, typ), "interpolation": "LINEAR"}); a["channels"].append({"sampler": len(a["samplers"]) - 1, "target": {"node": nid[b], "path": path}})
    for b, v in G.items():
        if b in nid: ch(b, "rotation", v, "VEC4")
    if ("Hips", "translation") in T: tt, v = T[("Hips", "translation")]; v = np.stack([np.interp(t, tt, v[:, i]) for i in range(3)], 1); ch("Hips", "translation", ht + (v - hs) * k, "VEC3")
    j["animations"].append(a)
j["buffers"] = [{"byteLength": len(out), "uri": "data:application/octet-stream;base64," + base64.b64encode(bytes(out)).decode()}]
json.dump(j, open(f"{R}/blender/src/{N}.json", "w"), separators=(",", ":")); os.remove(f"{R}/m/{N}.json"); shutil.move(f"{R}/m/{N}_0.jpg", f"{R}/blender/src/img/{N}_0.jpg")
from PIL import Image; Image.open(f"{R}/blender/src/img/{N}_0.jpg").save(f"{R}/m/{N}_0.webp", quality=86, method=6); print(N, [(x["name"], len(x["channels"])) for x in j["animations"]])
