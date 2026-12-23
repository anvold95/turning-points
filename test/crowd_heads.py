"""How far does a head in the crowd turn? Read straight from the baked tables (m/va_*.bin): best-fit turn of the head's points
about the upright axis, relative to the feet, over every clip.   python3 test/crowd_heads.py"""
import glob, json, struct, numpy as np, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(R + "/m/va_*.bin")):
    b = open(f, "rb").read(); n = struct.unpack("<I", b[:4])[0]; h = json.loads(b[4:4 + n]); o = 4 + n + (-n % 4); o += h["v"] * 4; o += h["i"] * 2; o += (-h["i"] * 2) % 4
    P = np.frombuffer(b, "<u2", h["f"] * h["v"] * 3, o).reshape(h["f"], h["v"], 3) / 65535 * h["s"] + np.array(h["lo"]); y = P[..., 1].mean(0); H = y > y.min() + .66 * (y.max() - y.min()); W = P[:h["clips"]["walk"][1]].mean(0)[H][:, [0, 2]]; W = W - W.mean(0); out = []
    for c, (r, k, *_) in h["clips"].items():
        a = [];
        for i in range(r, r + k): q = P[i][H][:, [0, 2]]; q = q - q.mean(0); a.append(np.degrees(np.arctan2((W[:, 0] * q[:, 1] - W[:, 1] * q[:, 0]).sum(), (W * q).sum())))
        a = np.unwrap(np.radians(a)); a = np.degrees(a); out.append(f"{c} {a.min():.0f}..{a.max():.0f}")
    print(os.path.basename(f)[3:-4].ljust(10), " | ".join(out))
