"""Painted skins -> moulded toys: every brush stroke is taken out, the few colours the figure is made of are left, even and clean.
python3 tools/toy.py            m/NAME_0.webp, m/va_NAME.webp -> m/toy/"""
import cv2, numpy as np, glob, os, sys, json, struct
W = set()
for f in glob.glob("m/*.glb"):
    b = open(f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]
    for i in json.loads(b[20:20 + n]).get("images", []): i.get("uri") and W.add(i["uri"])
W |= {os.path.basename(f) for f in glob.glob("m/va_*.webp")}; pick = sys.argv[1:]
for n in sorted(W):
    if pick and not any(p in n for p in pick) or not os.path.exists("m/" + n): continue
    im = cv2.imread("m/" + n, cv2.IMREAD_UNCHANGED); a = im[:, :, 3] if im.ndim == 3 and im.shape[2] == 4 else None; im = im[:, :, :3]
    if n.endswith(("_1.webp", "_2.webp")): cv2.imwrite("m/toy/" + n, cv2.resize(im, (64, 64), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80]); continue
    s = im.shape[0]; b = cv2.pyrMeanShiftFiltering(im, max(5, s // 90), 22, maxLevel=2); b = cv2.bilateralFilter(b, 9, 30, 6)
    lab = cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); p = lab.reshape(-1, 3) * np.float32([.55, 1.25, 1.25]); cv2.setRNGSeed(5); _, l, c = cv2.kmeans(p[::max(1, len(p) // 60000)], 13, None, (3, 80, .05), 4, cv2.KMEANS_PP_CENTERS)
    d = ((p[:, None, :] - c[None]) ** 2).sum(2); w = np.exp(-(d - d.min(1, keepdims=True)) / 14); w /= w.sum(1, keepdims=True); q = (w @ c / np.float32([.55, 1.25, 1.25])).reshape(lab.shape).astype(np.float32)
    o = lab.copy(); o[..., 0] = q[..., 0] * .72 + lab[..., 0] * .28; o[..., 1:] = q[..., 1:] * .45 + cv2.GaussianBlur(lab[..., 1:], (0, 0), s / 340) * .60; o = cv2.cvtColor(o, cv2.COLOR_LAB2BGR); o = (np.clip(o, 0, 1) * 255 + .5).astype(np.uint8); o = cv2.medianBlur(o, 5)
    if a is not None: o = np.dstack([o, a])
    cv2.imwrite("m/toy/" + n, o, [cv2.IMWRITE_WEBP_QUALITY, 90])
print(len(W), "skins")
