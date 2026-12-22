"""Lay a measured drawing over the orthographic render of the model: drawing | model | overlay (drawing in red)."""
import sys
from PIL import Image, ImageOps
import numpy as np
d, m, out = sys.argv[1:4]; box = tuple(map(int, sys.argv[4:8]))
D = Image.open(d).convert("L").crop(box); R = Image.open(m).convert("RGBA"); bg = Image.new("RGBA", R.size, (255, 255, 255, 255)); bg.alpha_composite(R); R = bg.convert("RGB").crop(box)
a = np.asarray(ImageOps.autocontrast(D, 2)).astype(float) / 255; r = np.asarray(R).astype(float); k = np.clip((0.75 - a) * 2.2, 0, 1)[..., None]
o = (r * .55 + 255 * .45) * (1 - k) + np.array([215, 20, 30.]) * k
w, h = D.size; S = Image.new("RGB", (w, h * 3 + 16), (255, 255, 255)); S.paste(D.convert("RGB"), (0, 0)); S.paste(R, (0, h + 8)); S.paste(Image.fromarray(o.astype("uint8")), (0, 2 * h + 16)); S.save(out)
