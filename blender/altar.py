"""A Greek monumental altar (after the Altar of Zeus Agoraios / Ares in the Agora): a stepped krepis, a block with a
moulded foot and crown, triglyph-like end panels and volute bolsters (the 'horns') at both ends, a hearth slab on top
with ash. About 3.2 x 2.0 x 1.4 m. Long axis along X; the steps face -Y (game +Z)."""
import os, math, sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import *

OUT = os.environ.get("OUT", "m/_raw_altar.glb")
MARB = M("marble", (0.95, 0.93, 0.88), 0.45)
STONE = M("stone_light", (0.86, 0.8, 0.7), 0.9)
DARK = M("inside_dark", (0.12, 0.1, 0.09), 0.95)
BLUE = M("paint_blue", (0.16, 0.3, 0.55), 0.6)
L, W = 3.2, 2.0
box("step0", L + 1.6, W + 1.6, 0.18, (0, -0.2, 0.09), STONE, bevel=0.02)
box("step1", L + 1.0, W + 1.0, 0.18, (0, -0.1, 0.27), STONE, bevel=0.02)
box("foot", L + 0.2, W + 0.2, 0.16, (0, 0, 0.44), MARB, bevel=0.03)
box("foot2", L + 0.1, W + 0.1, 0.08, (0, 0, 0.56), MARB, bevel=0.02)
box("body", L, W, 0.8, (0, 0, 1.0), MARB, bevel=0.01)
# panels on the long faces, a painted band, the crown moulding
for s in (-1, 1):
    for k in range(4):
        x = -L / 2 + 0.45 + k * (L - 0.9) / 3
        box(f"pan{s}{k}", 0.5, 0.04, 0.5, (x, s * (W / 2 + 0.01), 1.0), STONE, bevel=0.02)
    box(f"band{s}", L, 0.03, 0.1, (0, s * (W / 2 + 0.01), 1.34), BLUE)
box("crown", L + 0.24, W + 0.24, 0.14, (0, 0, 1.47), MARB, bevel=0.04)
box("hearth", L - 0.4, W - 0.5, 0.06, (0, 0, 1.56), DARK)
# volute bolsters at the ends: lathe rolls lying along Y, with spiral eyes
for sx in (-1, 1):
    o = lathe(f"roll{sx}", [(0.0, 0), (0.24, 0), (0.26, 0.05), (0.2, 0.15), (0.2, W - 0.15), (0.26, W - 0.05), (0.24, W), (0, W)], MARB, (sx * (L / 2 - 0.12), -W / 2, 1.7), seg=24)
    o.rotation_euler = (-math.pi / 2, 0, 0)
    for sy in (-1, 1):
        for r, d in ((0.17, 0.01), (0.1, 0.02), (0.04, 0.03)):
            e = lathe(f"eye{sx}{sy}{r}", [(r, 0), (r, 0.02), (0, 0.02)], BLUE if r == 0.1 else MARB, (sx * (L / 2 - 0.12), sy * (W / 2 + d), 1.7), seg=24)
            e.rotation_euler = (math.pi / 2, 0, 0)
finish(OUT)
