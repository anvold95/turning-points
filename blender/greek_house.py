"""Classical Athenian town houses (5th c. BC), after the excavated houses around the Agora (house of Simon, the
Industrial District): rubble socle, mud-brick walls under lime plaster, low-pitched terracotta roofs with cover tiles
and antefixes, a plain door with stone threshold and lintel, small high windows with shutters.
Variants (env V): a = one storey, gabled; b = two storeys with a timber gallery; c = L-plan with a walled court and pergola.
Footprint about 7 x 6 m; front faces -Y (game +Z). Origin at ground centre of the footprint."""
import os, math, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import *

V = os.environ.get("V", "a"); LO = os.environ.get("LO") == "1"; OUT = os.environ.get("OUT", f"m/_raw_ghouse_{V}{'_lo' if LO else ''}.glb")
random.seed({"a": 1, "b": 2, "c": 3}[V])
if LO:   # far-town version: no bevels, coarse lathes
    _box, _lathe = box, lathe
    def box(name, sx, sy, sz, loc, mat, bevel=0.0, rz=0.0): return _box(name, sx, sy, sz, loc, mat, 0.0, rz)
    def lathe(name, prof, mat, loc, seg=16, **kw): return _lathe(name, prof, mat, loc, seg=6)
STONE = M("stone", (0.78, 0.72, 0.62), 0.95)
PLAS = M("plaster", (0.93, 0.88, 0.78), 0.9)
WOOD = M("wood", (0.42, 0.28, 0.17), 0.8)
TILE = M("tiles", (0.72, 0.36, 0.22), 0.85)
DARK = M("inside_dark", (0.1, 0.08, 0.07), 0.9)

W, D = (7.0, 6.0) if V != "c" else (5.0, 6.0)
H = 3.4 if V != "b" else 6.0
SOC = 0.7

def block(x0, x1, y0, y1, h, name):
    """A plastered mud-brick block on a slightly wider rubble socle; rubble stones jut out of the socle."""
    box(name + "_soc", x1 - x0 + 0.12, y1 - y0 + 0.12, SOC, ((x0 + x1) / 2, (y0 + y1) / 2, SOC / 2), STONE, bevel=0.04)
    for k in ([] if LO else range(int((x1 - x0) * 2.2))):
        x = x0 + 0.2 + k * (x1 - x0 - 0.4) / max(1, int((x1 - x0) * 2.2) - 1)
        for y in (y0 - 0.07, y1 + 0.07):
            box(f"{name}_r{k}{y}", random.uniform(0.3, 0.5), 0.08, random.uniform(0.18, 0.3), (x, y, random.uniform(0.15, 0.5)), STONE, bevel=0.05)
    box(name + "_wall", x1 - x0, y1 - y0, h - SOC, ((x0 + x1) / 2, (y0 + y1) / 2, SOC + (h - SOC) / 2), PLAS, bevel=0.06)

def roof(x0, x1, y0, y1, z, pitch=0.3, along_x=True, name="r"):
    """A low gable of terracotta: pan tiles as a sheet, rows of half-round cover tiles, rafter ends under the eaves, antefixes."""
    span = (y1 - y0) if along_x else (x1 - x0); ln = (x1 - x0) if along_x else (y1 - y0)
    half = span / 2 + 0.45; rise = half * math.tan(pitch); sl = half / math.cos(pitch)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for s in (-1, 1):
        if along_x:
            o = box(f"{name}_pan{s}", ln + 0.7, sl, 0.1, (cx, cy + s * half / 2, z + rise / 2), TILE); o.rotation_euler = (-s * pitch, 0, 0)
        else:
            o = box(f"{name}_pan{s}", sl, ln + 0.7, 0.1, (cx + s * half / 2, cy, z + rise / 2), TILE); o.rotation_euler = (0, s * pitch, 0)
        n = int((ln + 0.6) / (0.84 if LO else 0.42))
        for k in range(n):
            t = -(ln + 0.6) / 2 + 0.21 + k * (ln + 0.6) / n
            if along_x:
                c = box(f"{name}_cov{s}{k}", 0.13, sl, 0.11, (cx + t, cy + s * half / 2, z + rise / 2 + 0.09), TILE, bevel=0.05); c.rotation_euler = (-s * pitch, 0, 0)
                if not LO: lathe(f"{name}_ant{s}{k}", [(0.09, 0), (0.11, 0.08), (0.06, 0.2), (0, 0.22)], TILE, (cx + t, cy + s * (half + 0.02), z - 0.02), seg=8)
            else:
                c = box(f"{name}_cov{s}{k}", sl, 0.13, 0.11, (cx + s * half / 2, cy + t, z + rise / 2 + 0.09), TILE, bevel=0.05); c.rotation_euler = (0, s * pitch, 0)
                if not LO: lathe(f"{name}_ant{s}{k}", [(0.09, 0), (0.11, 0.08), (0.06, 0.2), (0, 0.22)], TILE, (cx + s * (half + 0.02), cy + t, z - 0.02), seg=8)
        # rafter ends under the eaves
        for k in ([] if LO else range(int(ln / 0.6) + 1)):
            t = -ln / 2 + k * ln / int(ln / 0.6)
            if along_x: box(f"{name}_raf{s}{k}", 0.1, 0.5, 0.12, (cx + t, cy + s * (span / 2 + 0.2), z - 0.08), WOOD)
            else: box(f"{name}_raf{s}{k}", 0.5, 0.1, 0.12, (cx + s * (span / 2 + 0.2), cy + t, z - 0.08), WOOD)
    if along_x:
        box(f"{name}_ridge", ln + 0.8, 0.24, 0.18, (cx, cy, z + rise + 0.06), TILE, bevel=0.06)
        for s in (-1, 1): prism(f"{name}_gab{s}", [(-span / 2, 0), (span / 2, 0), (0, rise - 0.05)], 0.25, PLAS, (cx + s * (ln / 2 - 0.12), cy, z), rx=math.pi / 2, rz=math.pi / 2)
    else:
        box(f"{name}_ridge", 0.24, ln + 0.8, 0.18, (cx, cy, z + rise + 0.06), TILE, bevel=0.06)
        for s in (-1, 1): prism(f"{name}_gab{s}", [(-span / 2, 0), (span / 2, 0), (0, rise - 0.05)], 0.25, PLAS, (cx, cy + s * (ln / 2 - 0.12), z), rx=math.pi / 2)

def door(x, y, w=1.1, h=2.1):
    box("thr", w + 0.5, 0.5, 0.14, (x, y - 0.1, 0.07), STONE, bevel=0.02)
    box("door", w, 0.08, h, (x, y - 0.02, 0.14 + h / 2), WOOD, bevel=0.01)
    for k in range(4): box(f"plank{k}", 0.03, 0.1, h - 0.1, (x - w / 2 + (k + 1) * w / 5, y - 0.05, 0.14 + h / 2), DARK)
    for z in (0.5, h - 0.3): box(f"strap{z}", w - 0.1, 0.1, 0.07, (x, y - 0.06, 0.14 + z), DARK)
    box("lintel", w + 0.7, 0.36, 0.32, (x, y - 0.06, 0.14 + h + 0.16), STONE, bevel=0.03)
    for s in (-1, 1): box(f"jamb{s}", 0.22, 0.3, h, (x + s * (w / 2 + 0.11), y - 0.05, 0.14 + h / 2), STONE, bevel=0.02)

def window(x, y, z, face="y", w=0.6, h=0.7):
    if face == "y":
        box(f"win{x}{z}", w, 0.12, h, (x, y, z), DARK)
        box(f"sill{x}{z}", w + 0.3, 0.22, 0.1, (x, y - 0.06, z - h / 2 - 0.05), STONE)
        for s in (-1, 1):
            o = box(f"shut{x}{z}{s}", w / 2, 0.05, h, (x + s * (w * 0.75 + 0.05), y - 0.12, z), WOOD, bevel=0.01); o.rotation_euler = (0, 0, s * 0.35)
    else:
        box(f"win{y}{z}", 0.12, w, h, (x, y, z), DARK)
        box(f"sill{y}{z}", 0.22, w + 0.3, 0.1, (x + 0.06, y, z - h / 2 - 0.05), STONE)

if V == "a":
    block(-W / 2, W / 2, -D / 2, D / 2, H, "m")
    roof(-W / 2, W / 2, -D / 2, D / 2, H, 0.28, True, "r")
    door(-1.3, -D / 2 - 0.02)
    window(1.6, -D / 2 - 0.02, 2.5); window(W / 2 + 0.02, 0.8, 2.5, "x")
    box("bench", 1.8, 0.45, 0.45, (1.5, -D / 2 - 0.3, 0.22), STONE, bevel=0.03)
    for k in range(3): lathe(f"pot{k}", [(0.18, 0), (0.28, 0.25), (0.22, 0.5), (0.12, 0.6), (0.14, 0.66), (0, 0.66)], TILE, (W / 2 - 0.5 - k * 0.55, -D / 2 - 0.45, 0), seg=16)
elif V == "b":
    block(-W / 2, W / 2, -D / 2, D / 2, H, "m")
    roof(-W / 2, W / 2, -D / 2, D / 2, H, 0.26, False, "r")
    door(1.6, -D / 2 - 0.02)
    window(-1.6, -D / 2 - 0.02, 2.2); window(-1.4, -D / 2 - 0.02, 4.8); window(1.2, -D / 2 - 0.02, 4.8)
    # timber gallery on the upper floor, on posts, with a lean-to tile roof
    box("gal_floor", W - 1.0, 1.3, 0.16, (0, -D / 2 - 0.65, 3.3), WOOD)
    for k in range(9): box(f"joist{k}", 0.1, 1.4, 0.14, (-W / 2 + 0.6 + k * (W - 1.2) / 8, -D / 2 - 0.65, 3.17), WOOD)
    for k in range(4):
        x = -W / 2 + 0.6 + k * (W - 1.2) / 3
        box(f"post{k}", 0.16, 0.16, 5.2, (x, -D / 2 - 1.2, 2.6), WOOD, bevel=0.02)
        box(f"base{k}", 0.34, 0.34, 0.2, (x, -D / 2 - 1.2, 0.1), STONE, bevel=0.03)
    box("rail", W - 1.0, 0.08, 0.08, (0, -D / 2 - 1.24, 4.25), WOOD)
    for k in range(22): box(f"bal{k}", 0.05, 0.05, 0.9, (-W / 2 + 0.6 + k * (W - 1.2) / 21, -D / 2 - 1.24, 3.8), WOOD)
    o = box("lean", W - 0.6, 1.8, 0.08, (0, -D / 2 - 0.85, 5.55), TILE); o.rotation_euler = (0.22, 0, 0)
    for k in range(int((W - 0.6) / 0.42)):
        c = box(f"lcov{k}", 0.12, 1.8, 0.1, (-W / 2 + 0.5 + k * 0.42, -D / 2 - 0.85, 5.64), TILE, bevel=0.04); c.rotation_euler = (0.22, 0, 0)
    for k in range(3): lathe(f"pot{k}", [(0.15, 0), (0.24, 0.2), (0.18, 0.42), (0.1, 0.5), (0, 0.5)], TILE, (-W / 2 + 0.9 + k * 0.5, -D / 2 - 0.6, 3.38), seg=14)
else:
    # L-plan: a room range at the back and one side, the court in front behind a wall with a gate; vine pergola in the court
    block(-3.5, 1.5, 0.5, 3.0, H, "back")
    block(-3.5, -1.0, -3.0, 0.5, H, "side")
    roof(-3.5, 1.5, 0.5, 3.0, H, 0.28, True, "rb")
    roof(-3.5, -1.0, -3.0, 0.4, H - 0.05, 0.28, False, "rs")
    box("cwall_f", 4.5, 0.45, 2.3, (1.25, -2.8, 1.15), PLAS, bevel=0.05)
    box("cwall_fs", 4.62, 0.57, 0.5, (1.25, -2.8, 0.25), STONE, bevel=0.04)
    box("cwall_e", 0.45, 3.3, 2.3, (3.3, -1.0, 1.15), PLAS, bevel=0.05)
    box("cwall_es", 0.57, 3.42, 0.5, (3.3, -1.0, 0.25), STONE, bevel=0.04)
    box("cap_f", 4.7, 0.6, 0.12, (1.25, -2.8, 2.36), TILE); box("cap_e", 0.6, 3.5, 0.12, (3.3, -1.0, 2.36), TILE)
    door(0.8, -3.04, 1.2, 1.9)
    for k in range(4): box(f"perg{k}", 0.1, 3.2, 0.12, (-0.6 + k * 1.15, -1.1, 2.55), WOOD)
    for k in range(3): box(f"pergx{k}", 4.0, 0.08, 0.1, (1.1, -2.3 + k * 1.1, 2.66), WOOD)
    for x in (-0.6, 2.85): box(f"ppost{x}", 0.14, 0.14, 2.55, (x, 0.3, 1.27), WOOD)
    window(-2.25, -3.02, 2.4); window(1.5 - 0.02 + 0.04, 1.75, 2.4, "x")
    lathe("well", [(0.55, 0), (0.6, 0.6), (0.62, 0.7), (0.0, 0.7)], STONE, (2.2, -0.2, 0), seg=20)
finish(OUT)
