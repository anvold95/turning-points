"""Rigged named people: Meshy's skeleton, our own skin weights, and idle / talk moved over from the citizens' skeleton.
   python3 blender/regrig.py socrates RIG_DIR  ->  m/rg_socrates.json   (RIG_DIR holds rigged_character_glb.glb and basic_animations_walking_glb.glb)"""
import sys, os, json, base64
import numpy as np
from collections import defaultdict
from scipy.spatial.transform import Rotation as Q
from scipy.sparse import coo_matrix, diags
name, RD = sys.argv[1:3]; SRC = os.environ.get('SRC', name + '_chibi'); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigview import glb, acc, mats, chans
# per figure: plate = everything below this is a sculpted base and goes; hem = robe down to here; box = [bone, lo, hi] rigid things in the hand;
# arms: "free" takes the citizens' gestures as they are, a number keeps the sculpted pose and adds that much of the movement
CF = {"socrates": dict(plate=0, hem=.14, skirt=1, legs=.72, L=.15, R="free", armR=.115, box=[]),
      "euthyphro": dict(plate=0, hem=.20, skirt=1, legs=.72, L=.18, G=.55, **{"in": .5}, R="free", armR=.12, box=[["RightHand", (-.42, .52, .02), (-.15, 1.0, .5)]]),
      "woman": dict(plate=.052, hem=.16, skirt=1, legs=.66, L=.10, R="free", armR=.10, box=[["LeftHand", (.17, .2, -.02), (.6, .66, .5)]]),
      "guard": dict(plate=.05, hem=.3, skirt=0, legs=.8, L=.12, R=.22, armR=.12, box=[["LeftHand", (.37, -.1, .0), (.6, 1.4, .5)], ["RightForeArm", (-.7, .3, -.4), (-.335, .97, .5)]])}.get(name) or dict(dict(plate=0, hem=.16, skirt=0, legs=.85, L=.22, R=.3, armR=.105, box=[]), **json.loads(os.environ.get("CF", "{}")))
d, B = glb(f"{RD}/rigged_character_glb.glb"); p = d["meshes"][0]["primitives"][0]; a = p["attributes"]
P = acc(d, B, a["POSITION"]); N = acc(d, B, a["NORMAL"]); U = acc(d, B, a["TEXCOORD_0"]); I = acc(d, B, p["indices"]).astype(int).reshape(-1, 3)
s = d["skins"][0]; names = [d["nodes"][j]["name"] for j in s["joints"]]; ix = {n: i for i, n in enumerate(names)}; ib = acc(d, B, s["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1); BW = np.linalg.inv(ib)
if name == "socrates":   # the rigger lost the arm in the beard: elbow, wrist and hand as sculpted
    BW[ix["RightForeArm"]][:3, 3] = [-.33, .71, .12]; BW[ix["RightHand"]][:3, 3] = [-.17, .88, .27]; ib = np.linalg.inv(BW)
JP = {n: BW[i][:3, 3] for n, i in ix.items()}
Ji = acc(d, B, a["JOINTS_0"]).astype(int); Wi = acc(d, B, a["WEIGHTS_0"]); Wi /= Wi.sum(1, keepdims=True); K = len(names); w0 = np.zeros((len(P), K)); np.add.at(w0, (np.repeat(np.arange(len(P)), 4), Ji.ravel()), Wi.ravel())
from PIL import Image
og = json.load(open(f"{ROOT}/blender/src/{SRC}.json")); TX = np.array(Image.open(f"{ROOT}/blender/src/img/" + og["images"][og["textures"][og["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["uri"]).convert("RGB")).astype(float); th, tw = TX.shape[:2]
col = TX[np.clip((U[:, 1] % 1) * th, 0, th - 1).astype(int), np.clip((U[:, 0] % 1) * tw, 0, tw - 1).astype(int)]
if CF["plate"]:
    tc = TX[np.clip((U[I].mean(1)[:, 1] % 1) * th, 0, th - 1).astype(int), np.clip((U[I].mean(1)[:, 0] % 1) * tw, 0, tw - 1).astype(int)]; pale = (tc.min(1) > 105) & (tc.max(1) - tc.min(1) < 62); top = P[I][:, :, 1].max(1); I = I[~((top < CF["plate"]) | pale & (top < .11))]
# weld by position so weights agree across seams
key = np.round(P * 2500).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); M = inv.max() + 1; cnt = np.bincount(inv, minlength=M); V = np.stack([np.bincount(inv, P[:, k], M) / cnt for k in range(3)], 1); W = np.stack([np.bincount(inv, w0[:, k], M) / cnt for k in range(K)], 1)
ss = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
def seg(A, B_):
    A, B_ = np.array(A), np.array(B_); t = np.clip(((V - A) @ (B_ - A)) / max(1e-9, (B_ - A) @ (B_ - A)), 0, 1); return np.linalg.norm(V - (A + t[:, None] * (B_ - A)), axis=1), t
C = np.stack([np.bincount(inv, col[:, k], M) / cnt for k in range(3)], 1); r_, g_, b_ = C.T; skin = (r_ > 150) & (r_ - b_ > 45) & (g_ > 95) & (r_ - g_ > 18)
x, y, z = V.T; grp = np.zeros(M, int)   # 0 torso, 1 head, 2 left arm, 3 right arm, 4 skirt, 5 legs, 6 rigid
W2 = np.zeros((M, K)); hip = JP["Hips"][1]; nk = JP["neck"][1]; hd = JP["Head"][1]
# torso: along the spine by height
ch = ["Hips", "Spine02", "Spine01", "Spine", "neck", "Head"]; ys = np.array([JP[c][1] for c in ch]); ys[4] = nk; ys[5] = hd
for k in range(len(ch) - 1):
    m = (y >= ys[k]) & (y < ys[k + 1]); t = (y[m] - ys[k]) / (ys[k + 1] - ys[k]); W2[m, ix[ch[k]]] += 1 - t; W2[m, ix[ch[k + 1]]] += t
W2[y < ys[0], ix["Hips"]] = 1; W2[y >= ys[5], ix["Head"]] = 1
grp[y > hd] = 1
beard = (y > nk - .30) & (np.abs(x - JP["Head"][0]) < .24) & (z > JP["Head"][2] + .13) if name in ("socrates", "guard") else np.zeros(M, bool)
# arms: only what is really close to the bones
AD = {}
for S, g in (("Left", 2), ("Right", 3)):
    sh, el, wr = JP[S + "Arm"], JP[S + "ForeArm"], JP[S + "Hand"]; tip = wr + (wr - el) / np.linalg.norm(wr - el) * .13
    d1, t1 = seg(sh, el); d2, t2 = seg(el, wr); d3, _ = seg(wr, tip); r = CF["armR"]; mw = W[:, [ix[S + n] for n in ("Arm", "ForeArm", "Hand")]].sum(1)
    near = (np.minimum(np.minimum(d1 / 1.12, d2), d3 / 1.05) < r) & (mw > .35); AD[S] = np.minimum(np.minimum(d1, d2), d3)
    if S == "Right" and name == "socrates":   # the hand is on the beard: skin of the arm, not hair
        near = skin & (y < 1.09) & ((d2 < .115) | (d3 < .10) & (z > .2) | (d1 < .13) & (x < -.2))
    elif S == "Right" and name == "euthyphro": near = near & ~((b_ > r_ + 25)) & (x < -.10)
    elif S == "Right" and name == "woman": near = near & (x < -.225)
    ww = np.zeros((M, K)); f = d2 / (d1 + d2 + 1e-6); e = 1 - ss(.35, .65, f); ww[:, ix[S + "Arm"]] = 1 - e; h = ss(.62, 1.0, t2) * e; ww[:, ix[S + "ForeArm"]] = e - h; ww[:, ix[S + "Hand"]] = h
    k = ss(-.02, .26, t1 + (d1 > r) * -.3) if False else ss(.0, .30, t1); k = np.where(d2 < d1, 1, k)
    W2[near] = W2[near] * (1 - k[near])[:, None] + ww[near] * k[near][:, None]; grp[near & (k > .5)] = g
hair = (grp == 1) | beard & (grp < 2) & (y > nk - .30); W2[hair & (y > nk)] = np.eye(K)[ix["Head"]]; m = hair & (y <= nk); W2[m] = np.eye(K)[ix["Head"]]; grp[hair] = 1
# below the hips
low = (grp == 0) & (y < hip); side = ss(-.11, .11, x - (JP["LeftUpLeg"][0] + JP["RightUpLeg"][0]) / 2)
if CF["skirt"]:
    sk = low & (y > CF["hem"]); t = ss(hip, CF["hem"], y) * .62 if hip < CF["hem"] else (1 - ss(CF["hem"], hip, y)) * .62; W2[sk] = 0
    W2[sk, ix["Hips"]] = 1 - t[sk]; W2[sk, ix["LeftUpLeg"]] = (t * side)[sk]; W2[sk, ix["RightUpLeg"]] = (t * (1 - side))[sk]; grp[sk] = 4; ft = low & ~sk
else: ft = low
for S, m in (("Left", ft & (side >= .5)), ("Right", ft & (side < .5))):
    u, kn, an, to = (JP[S + n] for n in ("UpLeg", "Leg", "Foot", "ToeBase")); W2[m] = 0; ky, ay = kn[1], an[1]; h = V[m, 1]; b = ss(ky + .07, ky - .07 + 1e-9, h) if False else 1 - ss(ky - .07, ky + .07, h); f = 1 - ss(ay - .03, ay + .05, h); tz = ss(to[2] - .03, to[2] + .05, V[m, 2]) * f
    up = 1 - ss(u[1] - .02, hip + .02, h) if not CF["skirt"] else np.ones(m.sum()); W2[m, ix[S + "UpLeg"]] = (1 - b) * up; W2[m, ix["Hips"]] = (1 - b) * (1 - up); W2[m, ix[S + "Leg"]] = b * (1 - f); W2[m, ix[S + "Foot"]] = b * f - tz * b; W2[m, ix[S + "ToeBase"]] = tz * b; grp[m] = 5
for bone, lo, hi in CF["box"]:
    m = np.all((V >= lo) & (V <= hi), 1) & (grp != 1)
    if name == "euthyphro": m &= (AD["Right"] < .24) & (r_ - b_ > 28) & ~(b_ > r_)
    if name == "woman": 
        dk = m & (C.max(1) < 85); c_ = V[dk].mean(0); Ci = np.linalg.inv(np.cov((V[dk] - c_).T)); m = (np.einsum("ni,ij,nj->n", V - c_, Ci, V - c_) < 12) & (x > .17) & ~((r_ > 150) & (r_ - b_ > 75)) & (y < .74)
    if name == "guard" and bone == "LeftHand":   # the spear: everything along one line through its tip and the hand
        t_ = V[(z > .02) & (x > .36) & (y > 1.12) & (y < 1.5)].mean(0); c_ = V[(z > .02) & (x > .36) & (y > .85) & (y < 1.0)].mean(0); u_ = (t_ - c_) / np.linalg.norm(t_ - c_); m = (np.linalg.norm((V - c_) - ((V - c_) @ u_)[:, None] * u_, axis=1) < np.where((y < .55) & (y > .24), .10, .055)) & (y < 1.5) & (x > .2)
    grp[m] = 6; W2[m] = np.eye(K)[ix[bone]]
if name == "guard":   # quiver and bow are strapped to the back
    m = (z < -.13) & (y > .55) & (y < 1.25) & (grp != 6) & ((y < hd) | (np.abs(x) > .2)); W2[m] = np.eye(K)[ix["Spine"]]; grp[m] = 7
# triangles that would bridge a hand and something it only touches are cut; then weights are smoothed along the surface that is left
F = inv[I]; G = grp[F]; ARM = lambda q: (q == 2) | (q == 3) | (q == 6); cut = np.zeros(len(F), bool)
hand = W2[:, [ix["LeftHand"], ix["RightHand"], ix["LeftForeArm"], ix["RightForeArm"]]].sum(1) > .6
FR = [g for g, S in ((3, "R"),) if CF[S] == "free"]
for o in (1, 4, 0, 5, 7): cut |= (hand[F] & ((G == 3) if FR else False) | (G == 6) & (name == "euthyphro")).any(1) & (G == o).any(1)
if name in ("socrates",): cut |= (G == 3).any(1) & (G == 1).any(1)
I2 = I[~cut]; F2 = inv[I2]; E = np.concatenate([F2[:, [0, 1]], F2[:, [1, 2]], F2[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(M, M)).tocsr(); A.data[:] = 1; dg = np.asarray(A.sum(1)).ravel(); A = diags(1 / np.maximum(dg, 1)) @ A
fix = (grp == 6) | (grp == 3) & (AD["Right"] < .5) & hand | (grp == 1) & (y > hd + .02) | (grp == 7) | (dg == 0)
for _ in range(14): S_ = .5 * W2 + .5 * (A @ W2); W2 = np.where(fix[:, None], W2, S_)
# an inside behind the cloth, in the cloth's own colour, so a lifted arm never shows daylight
if CF["skirt"]:
    body = (grp == 0) | (grp == 4); y0, y1 = CF["hem"] + .03, nk + .01; ys_ = np.linspace(y0, y1, 12); LV = []; LW = []; LU = []; cu = {}
    for yy in ys_:
        m = body & (np.abs(y - yy) < .035); q = V[m]; c = np.array([np.median(q[:, 0]) if 0 else JP["Hips"][0] * .5 + q[:, 0].mean() * .5, 0, q[:, 2].mean()]); rx, rz = np.percentile(np.abs(q[:, 0] - c[0]), 62) * CF.get("in", .72), np.percentile(np.abs(q[:, 2] - c[2]), 62) * CF.get("in", .72)
        idx = np.where(m)[0]; pick = idx[np.argmin(np.abs(C[idx] - np.median(C[idx], 0)).sum(1))]; cu.setdefault("uv", U[np.where(inv == np.where(body & (z > 0) & (y > .4) & (y < .7) & (np.abs(x) < .15))[0][np.argmin(np.abs(C[body & (z > 0) & (y > .4) & (y < .7) & (np.abs(x) < .15)] - np.median(C[body & (z > 0) & (y > .4) & (y < .7) & (np.abs(x) < .15)], 0)).sum(1))])[0][0]]); uv = cu["uv"]; wt = np.median(W2[idx], 0); wt = W2[idx].mean(0); wt[[ix[S + n] for S in ("Left", "Right") for n in ("Arm", "ForeArm", "Hand", "Shoulder")]] = 0; wt /= wt.sum()
        for a_ in range(14): an = a_ / 14 * 2 * np.pi; LV.append([c[0] + np.cos(an) * rx, yy, c[2] + np.sin(an) * rz]); LU.append(uv); LW.append(wt)
    n0 = len(P); LV = np.array(LV); T_ = [];
    for r0 in range(11):
        for a_ in range(14): q0, q1 = r0 * 14 + a_, r0 * 14 + (a_ + 1) % 14; T_ += [[q0, q0 + 14, q1], [q1, q0 + 14, q1 + 14]]
    LN = LV - np.array([LV[:, 0].mean(), 0, LV[:, 2].mean()]); LN[:, 1] = 0; LN /= np.linalg.norm(LN, axis=1, keepdims=True); P = np.vstack([P, LV]); N = np.vstack([N, LN]); U = np.vstack([U, LU]); I2 = np.vstack([I2, np.array(T_) + n0]); W2 = np.vstack([W2, LW]); inv = np.r_[inv, M + np.arange(len(LV))]
o4 = np.argsort(-W2, 1)[:, :4]; w4 = np.take_along_axis(W2, o4, 1); w4 /= w4.sum(1, keepdims=True); JO = o4[inv]; WO = w4[inv]
print(name, "verts", len(P), "cut", int(cut.sum()), "groups", np.bincount(grp, minlength=8).tolist())
# ---------- motion
wd, wB = glb(f"{RD}/basic_animations_walking_glb.glb"); wch, wT = chans(wd, wB, 0)
def raw(f):
    dd = json.load(open(f"{ROOT}/blender/src/{f}.json")); BB = [base64.b64decode(b["uri"].split(",")[1]) if b["uri"].startswith("data:") else open(f"{ROOT}/m/" + b["uri"], "rb").read() for b in dd["buffers"]]; o = []; t = 0
    for b in BB: o.append(t); t += len(b)
    for v in dd["bufferViews"]: v["byteOffset"] = v.get("byteOffset", 0) + o[v["buffer"]]
    for i, ac in enumerate(dd["accessors"]): pass
    return dd, b"".join(BB)
src = "cit_woman" if name == "woman" else "cit_man"; cd, cB = raw(src)
par = {c: i for i, n in enumerate(d["nodes"]) for c in n.get("children", [])}; PN = {names[k]: (d["nodes"][par[j]]["name"] if par.get(j) in s["joints"] else None) for k, j in enumerate(s["joints"])}
order = []; add = lambda k: None if k in order else ((add(PN[k]) if PN[k] else None), order.append(k)); [add(k) for k in names]
bindL = {k: Q.from_matrix((np.linalg.inv(BW[ix[PN[k]]][:3, :3]) if PN[k] else np.linalg.inv(np.eye(3) * .01)) @ BW[ix[k]][:3, :3] / np.linalg.norm((np.linalg.inv(BW[ix[PN[k]]][:3, :3]) if PN[k] else np.eye(3) * 100) @ BW[ix[k]][:3, :3], axis=0)) for k in names}
bindT = {k: ((ib[ix[PN[k]]] @ BW[ix[k]])[:3, 3] if PN[k] else BW[ix[k]][:3, 3] * 100) for k in names}
def sample(dd, BB, clip, ts):
    ci = next(i for i, q in enumerate(dd["animations"]) if clip in q["name"]); c, T = chans(dd, BB, ci); nn = {q.get("name"): i for i, q in enumerate(dd["nodes"])}; out = {}
    for k in names:
        i = nn[k]; r = c.get((i, "rotation"))
        if r is None: out[k] = Q.from_quat(np.repeat([dd["nodes"][i].get("rotation", [0, 0, 0, 1])], len(ts), 0)); continue
        t0, v = r; v = v / np.linalg.norm(v, axis=1, keepdims=True); v = v.copy()
        for j in range(1, len(v)):
            if v[j] @ v[j - 1] < 0: v[j] *= -1
        q = np.stack([np.interp(ts, t0, v[:, m]) for m in range(4)], 1); out[k] = Q.from_quat(q)
    h = c.get((nn["Hips"], "translation")); hp = np.stack([np.interp(ts, h[0], h[1][:, m]) for m in range(3)], 1); return out, hp
def dur(dd, BB, clip): ci = next(i for i, q in enumerate(dd["animations"]) if clip in q["name"]); return chans(dd, BB, ci)[1]
def gain(q, g): return Q.from_rotvec(q.as_rotvec() * g)
def feet(rot, hp):   # world height of toes and ankles
    WR = {}; WX = {}; o = []
    for k in order:
        r = rot[k]; 
        if PN[k]: WR[k] = WR[PN[k]] * r; WX[k] = WX[PN[k]] + WR[PN[k]].apply(bindT[k])
        else: WR[k] = r; WX[k] = hp
    return {k: WX[k] for k in ("LeftToeBase", "RightToeBase", "LeftFoot", "RightFoot")}
b0 = feet({k: Q.from_quat(bindL[k].as_quat()[None]) for k in names}, bindT["Hips"][None]); gy = min(b0[k][0, 1] for k in ("LeftToeBase", "RightToeBase"))
clips = {}; T = wT; n = 33; ts = np.linspace(0, T, n); R, hp = sample(wd, wB, "walk", ts); mean = {k: Q.concatenate([R[k]]).mean() for k in names}; out = {}
for k in names:
    dl = mean[k].inv() * R[k]; leg = k[-3:] in ("Leg", "oot") or "ToeBase" in k
    if leg: out[k] = bindL[k] * gain(bindL[k].inv() * R[k], 1) if not CF["skirt"] else mean[k] * gain(dl, CF["legs"] if "UpLeg" in k or k.endswith("Leg") else .9)
    elif "Left" in k: out[k] = bindL[k] * gain(dl, .22)
    elif "Right" in k: out[k] = bindL[k] * gain(dl, .45 if CF["R"] == "free" else .4)
    elif k == "Hips": out[k] = R[k]
    else: out[k] = bindL[k] * gain(dl, .8)
h2 = np.stack([(hp[:, 0] - hp[:, 0].mean()) * .7 + bindT["Hips"][0], np.full(n, bindT["Hips"][1]), np.full(n, bindT["Hips"][2])], 1); f = feet(out, h2); lo = np.minimum(f["LeftToeBase"][:, 1], f["RightToeBase"][:, 1]); lift = np.minimum(lo, np.minimum(f["LeftFoot"][:, 1], f["RightFoot"][:, 1]) - (b0["LeftFoot"][0, 1] - gy)); h2[:, 1] += gy - lift
v = f["LeftToeBase"][:, 2]; on = f["LeftToeBase"][:, 1] - lift < 2.5; vz = -np.gradient(v, ts); spd = float(np.median(vz[on & (vz > 0)])) / 100; clips["walk"] = (ts, out, h2)
idl, _ = sample(cd, cB, "idle", np.linspace(0, dur(cd, cB, "idle"), 60)); im = {k: idl[k].mean() for k in names}
for cl in ("idle", "talk"):
    T = dur(cd, cB, cl); n = int(T * 15) + 1; ts = np.linspace(0, T, n); R, hp = sample(cd, cB, cl, ts); out = {}
    for k in names:
        dl = im[k].inv() * R[k]; leg = k[-3:] in ("Leg", "oot") or "ToeBase" in k
        if leg: out[k] = Q.from_quat(np.repeat(bindL[k].as_quat()[None], n, 0))
        elif "Left" in k: out[k] = bindL[k] * gain(dl, CF["L"])
        elif "Right" in k and CF["R"] == "free" and cl == "talk" and k != "RightShoulder":   # leave the sculpted pose, gesture, come back
            e = np.clip(np.minimum(ts, T - ts) / .5, 0, 1); e = e * e * (3 - 2 * e); q0 = Q.from_quat(np.repeat(bindL[k].as_quat()[None], n, 0)); out[k] = q0 * Q.from_rotvec((q0.inv() * R[k]).as_rotvec() * (e * CF.get("G", .9))[:, None])
        elif "Right" in k: out[k] = bindL[k] * gain(dl, .3 if CF["R"] == "free" else CF["R"])
        elif k == "Hips": out[k] = bindL[k] * gain(dl, .25)
        else: out[k] = bindL[k] * gain(dl, .55 if cl == "idle" else .8)
    if name == "socrates" and cl == "talk":   # from the beard, out to you, open, a small turn, and back to thinking
        v0 = np.array([.19, .26, .18]); v0 /= np.linalg.norm(v0); KEY = [(0, v0), (.10, v0), (.20, [-.05, .10, .5]), (.32, [-.12, .28, .42]), (.40, [-.02, .12, .5]), (.50, [-.22, .16, .42]), (.62, [-.10, .26, .44]), (.72, [0, .16, .5]), (.86, v0), (1, v0)]
        Rb = lambda k: Q.from_matrix(BW[ix[k]][:3, :3] / np.linalg.norm(BW[ix[k]][:3, :3], axis=0)); rv = []
        for _, v in KEY: v = np.array(v, float); v /= np.linalg.norm(v); c = np.cross(v0, v); sn = np.linalg.norm(c); rv.append(c / max(sn, 1e-9) * np.arctan2(sn, v0 @ v))
        kt = np.array([k for k, _ in KEY]); fr = ts / T; j = np.clip(np.searchsorted(kt, fr) - 1, 0, len(kt) - 2); u = (fr - kt[j]) / (kt[j + 1] - kt[j]); u = u * u * (3 - 2 * u); rv = np.array(rv); D_ = Q.from_rotvec(rv[j] * (1 - u)[:, None] + rv[j + 1] * u[:, None])
        out["RightForeArm"] = Rb("RightArm").inv() * D_ * Rb("RightForeArm"); amt = np.linalg.norm(D_.as_rotvec(), axis=1); out["RightArm"] = Rb("RightShoulder").inv() * Q.from_rotvec(np.outer(amt, [-.16, 0, -.10])) * Rb("RightArm")
        out["RightHand"] = Q.from_quat(np.repeat(bindL["RightHand"].as_quat()[None], n, 0)); out["RightShoulder"] = Q.from_quat(np.repeat(bindL["RightShoulder"].as_quat()[None], n, 0))
    h2 = np.repeat(bindT["Hips"][None], n, 0); clips[cl] = (ts, out, h2)
# ---------- write in the game's format
buf = bytearray(); J = {"asset": {"version": "2.0"}, "scene": 0, "accessors": [], "bufferViews": [], "animations": []}
def put(x, t, ty, tgt=None, mm=False):
    while len(buf) % 4: buf.append(0)
    x = np.asarray(x, t); J["bufferViews"].append({"buffer": 0, "byteOffset": len(buf), "byteLength": x.nbytes, **({"target": tgt} if tgt else {})}); buf.extend(x.tobytes()); q = {"bufferView": len(J["bufferViews"]) - 1, "componentType": {"<f4": 5126, "<u2": 5123, "u1": 5121}[t], "count": len(x) if ty != "IDX" else x.size, "type": "SCALAR" if ty == "IDX" else ty}
    if mm: q["min"] = np.atleast_1d(x.min(0)).astype(float).tolist(); q["max"] = np.atleast_1d(x.max(0)).astype(float).tolist()
    J["accessors"].append(q); return len(J["accessors"]) - 1
# threads: triangles that some pose pulls far out of shape are cut
def posed(cl, i):
    ts, out, h2 = clips[cl]; GR = {}; GX = {}
    for k in order:
        r_1 = out[k][i]
        if PN[k]: GR[k] = GR[PN[k]] * r_1; GX[k] = GX[PN[k]] + GR[PN[k]].apply(bindT[k])
        else: GR[k] = r_1; GX[k] = h2[i]
    Mx = np.zeros((K, 3, 4))
    for k in names: m4 = np.eye(4); m4[:3, :3] = GR[k].as_matrix() * .01; m4[:3, 3] = GX[k] * .01; Mx[ix[k]] = (m4 @ ib[ix[k]])[:3]
    return np.einsum("nk,nkij,nj->ni", WO, Mx[JO], np.c_[P, np.ones(len(P))])
el = lambda X: np.max(np.stack([np.linalg.norm(X[I2[:, a_]] - X[I2[:, b_1]], axis=1) for a_, b_1 in ((0, 1), (1, 2), (2, 0))]), 0)
e0 = el(P); bad = np.zeros(len(I2), bool)
for cl, st, lim in (("talk", 6, 1.7), ("idle", 15, 2.1), ("walk", 4, 2.6)):
    for i in range(0, len(clips[cl][0]), st): q = el(posed(cl, i)); bad |= (q > e0 * lim) & (q > .035)
gi = np.r_[grp, np.zeros(len(P) - len(grp), int)][np.minimum(inv, len(grp) + 0)] if False else np.concatenate([grp, np.zeros(max(0, inv.max() + 1 - len(grp)), int)])[inv]; bad &= (gi[I2] == 3).any(1); I2 = I2[~bad]; print("  threads cut", int(bad.sum()))
used, back = np.unique(I2, return_inverse=True); base = CF["plate"]
prim = {"attributes": {"POSITION": put(P[used], "<f4", "VEC3", 34962, True), "NORMAL": put(N[used], "<f4", "VEC3", 34962), "TEXCOORD_0": put(U[used], "<f4", "VEC2", 34962), "JOINTS_0": put(JO[used], "u1", "VEC4", 34962), "WEIGHTS_0": put(WO[used], "<f4", "VEC4", 34962)}, "indices": put(back.reshape(-1), "<u2", "IDX", 34963), "material": 0}
J["materials"] = og["materials"][:1]; J["textures"] = og["textures"]; J["images"] = og["images"]; J["samplers"] = og.get("samplers", [{}]); J["meshes"] = [{"primitives": [prim]}]
jn = {k: i for i, k in enumerate(names)}; NN = []
for k in names: r = bindL[k].as_quat(); NN.append({"name": k, "translation": bindT[k].tolist(), "rotation": r.tolist(), **({"children": [jn[c] for c in names if PN[c] == k]} if any(PN[c] == k for c in names) else {})})
NN.append({"name": "Armature", "scale": [.01] * 3, "children": [jn[k] for k in names if not PN[k]], "translation": [0, -base, 0]}); NN.append({"name": "body", "mesh": 0, "skin": 0}); J["nodes"] = NN; J["scenes"] = [{"nodes": [len(names), len(names) + 1]}]
J["skins"] = [{"joints": list(range(len(names))), "inverseBindMatrices": put(ib.transpose(0, 2, 1).reshape(-1, 16), "<f4", "MAT4"), "skeleton": jn["Hips"]}]
for cl, (ts, out, h2) in clips.items():
    ti = put(ts, "<f4", "SCALAR", None, True); an = {"name": cl, "channels": [], "samplers": []}
    def chn(i, path, o): an["samplers"].append({"input": ti, "output": o, "interpolation": "LINEAR"}); an["channels"].append({"sampler": len(an["samplers"]) - 1, "target": {"node": i, "path": path}})
    for k in names:
        q = out[k].as_quat().copy()
        for i in range(1, len(q)):
            if q[i] @ q[i - 1] < 0: q[i] *= -1
        chn(jn[k], "rotation", put(q, "<f4", "VEC4"))
    chn(jn["Hips"], "translation", put(h2, "<f4", "VEC3")); J["animations"].append(an)
J["buffers"] = [{"byteLength": len(buf), "uri": "data:application/octet-stream;base64," + base64.b64encode(bytes(buf)).decode()}]; json.dump(J, open(f"{ROOT}/blender/src/rg_{name}.json", "w"), separators=(",", ":")); print("  walk", round(spd, 2), "m/s", os.path.getsize(f"{ROOT}/blender/src/rg_{name}.json") // 1024, "KB, images", len(J["images"]), "orig prims", len(og["meshes"][0]["primitives"]), "mats", len(og["materials"]))
