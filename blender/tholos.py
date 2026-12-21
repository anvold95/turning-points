"""The Tholos of the Athenian Agora (c. 470 BC), where the prytaneis dined and slept: a drum of fine limestone on a
stepped base, a conical roof of diamond-shaped terracotta tiles in rings, a finial at the apex, one door to the east
with a small porch. Built at map scale (radius 6 m). Door faces +X (game +X)."""
import os, math, sys
sys.path.insert(0, os.path.dirname(__file__))
from _common import *

OUT = os.environ.get("OUT", "m/_raw_tholos.glb")
STONE = M("stone_light", (0.88, 0.83, 0.72), 0.9)
MARB = M("marble", (0.95, 0.93, 0.88), 0.45)
TILE = M("tiles", (0.74, 0.38, 0.23), 0.85)
DARK = M("inside_dark", (0.1, 0.08, 0.07), 0.9)
WOOD = M("wood", (0.4, 0.27, 0.16), 0.8)
R, HW = 6.0, 4.4
# stepped base and the drum with a socle course, string course and cornice
lathe("steps", [(R + 1.0, 0), (R + 1.0, 0.2), (R + 0.6, 0.2), (R + 0.6, 0.4), (R + 0.25, 0.4), (R + 0.25, 0.55), (0, 0.55)], STONE, (0, 0, 0), seg=96)
lathe("socle", [(R + 0.08, 0), (R + 0.08, 0.7), (R, 0.75), (0, 0.75)], STONE, (0, 0, 0.55), seg=96)
lathe("drum", [(R, 0), (R, HW - 0.75), (0, HW - 0.75)], STONE, (0, 0, 1.3), seg=96)
# horizontal joints of the ashlar courses as shallow grooves (thin dark rings)
for k in range(1, 8):
    lathe(f"joint{k}", [(R + 0.006, 0), (R + 0.006, 0.025), (0, 0.025)], DARK, (0, 0, 1.3 + k * 0.48), seg=96)
lathe("cornice", [(R, 0), (R + 0.12, 0.05), (R + 0.12, 0.3), (R + 0.45, 0.42), (R + 0.6, 0.58), (R + 0.6, 0.72), (0, 0.72)], MARB, (0, 0, 4.55), seg=96)
# conical roof: a cone of tiles with radial rows of cover tiles and a ring of antefixes at the eaves
z0 = 5.27; RR = R + 0.75; RH = 2.9
lathe("roof", [(RR, 0), (RR, 0.12), (0.35, RH), (0, RH)], TILE, (0, 0, z0), seg=96)
n = 72; ang = math.atan2(RH, RR - 0.35); ln = math.hypot(RH, RR - 0.35)
for k in range(n):
    a = k * 2 * math.pi / n; mid = (RR + 0.35) / 2
    o = box(f"cov{k}", ln * 0.97, 0.11, 0.1, (math.cos(a) * mid, math.sin(a) * mid, z0 + RH / 2 + 0.1), TILE, bevel=0.04)
    o.rotation_euler = (0, ang, a)
    lathe(f"ant{k}", [(0.1, 0), (0.12, 0.1), (0.06, 0.24), (0, 0.26)], TILE, (math.cos(a) * RR, math.sin(a) * RR, z0 + 0.02), seg=8)
# rings of tile courses for the stepped look of overlapping rows
for k in range(1, 7):
    t = k / 7; r = RR + (0.35 - RR) * t
    lathe(f"course{k}", [(r + 0.06, 0), (r + 0.06, 0.06), (r - 0.02, 0.09), (0, 0.09)], TILE, (0, 0, z0 + RH * t + 0.02), seg=96)
# finial: a marble anthemion on a drum
lathe("finial", [(0.5, 0), (0.5, 0.25), (0.3, 0.35), (0.38, 0.6), (0.16, 0.9), (0.28, 1.2), (0, 1.5)], MARB, (0, 0, z0 + RH - 0.1), seg=24)
# the east door with a small prostyle porch: two Doric columns, an architrave, a little gable
box("door", 0.2, 1.8, 3.0, (R - 0.04, 0, 0.55 + 1.5 + 0.75), DARK)
box("doorleaf", 0.08, 1.6, 2.8, (R + 0.02, 0, 0.55 + 1.4 + 0.75), WOOD, bevel=0.01)
box("lintel", 0.4, 2.6, 0.36, (R + 0.08, 0, 0.55 + 3.2 + 0.75), MARB, bevel=0.02)
for y in (-1.2, 1.2):
    box(f"jamb{y}", 0.38, 0.36, 3.0, (R + 0.08, y, 0.55 + 1.5 + 0.75), MARB, bevel=0.02)
box("porch_floor", 2.2, 3.6, 0.3, (R + 1.2, 0, 0.55 + 0.15), STONE, bevel=0.02)
for y in (-1.3, 1.3):
    fluted_shaft(f"pcol{y}", 3.05, 0.26, 0.21, 16, MARB, (R + 1.9, y, 0.85), seg=32, rings=4, depth=0.02)
    lathe(f"pech{y}", [(0.21, 0), (0.3, 0.14), (0.31, 0.2), (0, 0.2)], MARB, (R + 1.9, y, 3.9), seg=24)
    box(f"paba{y}", 0.62, 0.62, 0.12, (R + 1.9, y, 4.16), MARB)
    box(f"pwall{y}", 1.6, 0.3, 3.4, (R + 0.9, y * 1.25, 0.55 + 0.3 + 1.7), STONE, bevel=0.02)
box("p_arch", 1.0, 3.3, 0.4, (R + 1.9, 0, 4.42), MARB, bevel=0.02)
box("p_beam", 2.4, 3.5, 0.25, (R + 1.2, 0, 4.74), MARB, bevel=0.02)
prism("p_gable", [(-1.8, 0), (1.8, 0), (0, 0.8)], 0.3, MARB, (R + 2.25, 0, 4.86), rx=math.pi / 2, rz=math.pi / 2)
for s in (-1, 1):
    o = box(f"p_roof{s}", 2.5, 2.0, 0.1, (R + 1.2, s * 0.9, 5.25), TILE); o.rotation_euler = (-s * 0.42, 0, 0)
finish(OUT)
