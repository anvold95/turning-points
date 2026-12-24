"""Which part of the player's texture is skin, hair, iris, shirt, trousers, leather?  Writes m/<name>_part.png (values 0..6 * 40) at 512.
Colour decides, helped by where on the body the texel sits."""
import sys, os, json, base64, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5122: np.int16, 5120: np.int8, 5121: np.uint8}[a['componentType']]
    st = v.get('byteStride', 0) or n * np.dtype(dt).itemsize; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); raw = np.frombuffer(b, np.uint8)
    x = np.stack([np.frombuffer(raw[o + k * np.dtype(dt).itemsize: ].tobytes()[:(a['count'] - 1) * st + np.dtype(dt).itemsize].ljust(a['count'] * st, b'\0'), np.uint8).reshape(-1, st)[:, :np.dtype(dt).itemsize].copy().view(dt)[:, 0] for k in range(n)], 1).astype(float)
    return x / {5123: 65535, 5122: 32767, 5121: 255, 5120: 127}[a['componentType']] if a.get('normalized') else x
def run(n):
    j = json.load(open(f'{R}/blender/src/{n}.json')); b = base64.b64decode(j['buffers'][0]['uri'].split(',')[1]); p = j['meshes'][0]['primitives'][0]; P = acc(j, b, p['attributes']['POSITION']); U = acc(j, b, p['attributes']['TEXCOORD_0']); I = acc(j, b, p['indices']).astype(int).reshape(-1, 3)
    im = cv2.imread(f'{R}/blender/src/img/{n}_0.jpg'); S = im.shape[0]; lo, hi = P.min(0), P.max(0); print(n, 'box', lo.round(2), hi.round(2), 'tris', len(I), 'tex', S)
    up = int(np.argmax(hi - lo)); Q = (P - lo) / (hi[up] - lo[up]); pos = np.zeros((S, S, 3), np.float32); cov = np.zeros((S, S), bool)
    for t in I:
        u = U[t] * S; x0, y0 = np.maximum(np.floor(u.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(u.max(0)).astype(int) + 1, S - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); a, c, d = u; D = (c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1])
        if abs(D) < 1e-9: continue
        w1 = ((X - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (Y - a[1])) / D; w2 = ((c[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (c[1] - a[1])) / D; m = (w1 >= -.02) & (w2 >= -.02) & (w1 + w2 <= 1.02)
        q = Q[t[0]] + w1[..., None] * (Q[t[1]] - Q[t[0]]) + w2[..., None] * (Q[t[2]] - Q[t[0]]); pos[y0:y1 + 1, x0:x1 + 1][m] = q[m]; cov[y0:y1 + 1, x0:x1 + 1][m] = 1
    np.savez(f'/tmp/{n}_pos.npz', pos=pos, cov=cov); return im, pos, cov, up
def classify(n):
    im, pos, cov, up = run(n); rgb = im[..., ::-1].astype(np.float32); h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); H, S_, V = h[..., 0].astype(int) * 2, h[..., 1] / 255., h[..., 2] / 255.; y = pos[..., 1]; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    c = np.zeros(V.shape, np.uint8); head = y > .60
    skin = (V > .62) & (r > g + 22) & (S_ > .10) & (S_ < .48) & ((H < 28) | (H > 340)); dark = V < .34
    if n == "pl_boy":
        cloth = (S_ < .13) & (V > .52) & (y < .665); brown = (H > 18) & (H < 42) & (S_ > .22) & (S_ < .62) & (V > .30) & (V < .62) & (y < .42); c[cloth] = 4; c[brown] = 5
    else:
        yel = (H > 34) & (H < 52) & (S_ > .35) & (V > .5) & ~head; gry = (S_ < .13) & (V > .3) & ~head; blu = (H > 180) & (H < 225) & (S_ > .3); c[yel] = 4; c[gry | blu] = 5
    c[skin] = 1; hair = dark & (y > (.64 if n == "pl_boy" else .56)); c[hair] = 2; lea = (c == 0) & (V > .10) & (H > 8) & (H < 40) & (S_ > .5) & ~head; c[lea] = 6
    # eyes: on the face, white areas; the iris is what is neither white, black nor skin close to the pupil
    zf = pos[..., 2]; front = head & (zf > np.percentile(zf[cov & head], 70)); wh = front & (V > .86) & (S_ < .07) & cov; eyes = []
    for sd in (-1, 1):
        cx = np.median(pos[..., 0][cov & head]); m = wh & (np.sign(pos[..., 0] - cx) == sd)
        if m.sum() < 20: print("  no eye", sd); continue
        q = np.median(pos[m], 0); d = np.linalg.norm(pos - q, axis=-1); near = (d < .055) & cov; dk = near & (V < .16); pu = np.median(pos[dk], 0) if dk.sum() > 10 else q; d = np.linalg.norm(pos - pu, axis=-1); ir = (d < .040) & cov & (V > .17) & (V < .80) & ((S_ < .3) if n == "pl_boy" else (S_ > .25)) & ~((r > g + 30) & (V > .62)); c[(d < .05) & (c == 2) & cov] = 0; c[ir] = 3; eyes.append((q.round(3).tolist(), pu.round(3).tolist(), int(ir.sum())))
    print("  eyes", eyes, "counts", np.bincount(c[cov], minlength=7))
    # texels outside the triangles take the class of the nearest covered one, thin specks go
    c[~cov] = 255; from scipy.ndimage import distance_transform_edt; k = distance_transform_edt(c == 255, return_distances=False, return_indices=True); c = c[k[0], k[1]]
    cv2.imwrite(f"{R}/m/{n}_part.png", cv2.resize(c, None, fx=.5, fy=.5, interpolation=cv2.INTER_NEAREST) * 40)
    pal = np.array([[90, 90, 90], [255, 190, 160], [140, 60, 200], [0, 220, 255], [80, 200, 90], [70, 110, 255], [190, 110, 40]], np.uint8); out = []
    for sg in (1, -1):
        for src in (im, pal[c][..., ::-1]):
            o = np.full((620, 420, 3), 255, np.uint8); zb = np.full((620, 420), -9.); m = cov; X = ((pos[..., 0] - .325) * sg * 600 + 210).astype(int)[m]; Y = (610 - pos[..., 1] * 600).astype(int)[m]; Z = (pos[..., 2] * sg)[m]; C = src[m]; o_ = np.argsort(Z); X, Y, C = X[o_].clip(0, 418), Y[o_].clip(0, 618), C[o_]
            for dx in (0, 1):
                for dy in (0, 1): o[Y + dy, X + dx] = C
            out.append(o)
    cv2.imwrite(f"/tmp/{n}_part.jpg", np.hstack(out))
if __name__ == "__main__":
    for n in sys.argv[1:] or ["pl_boy", "pl_girl"]: classify(n)
