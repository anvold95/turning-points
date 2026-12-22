# Work order from the owner (22 Dec 2026). No questions until all of it is done; full freedom.

A. WORLD, all eras: every building and town plan checked against a drawing (plan, elevation, SECTION and SIDE view), overlay kept.
   At least 10 iterations, each logged in docs/ITERATIONS.md (what was wrong, what changed, how it was checked).
B. GAMEPLAY, one era that really works (Athens): immersive, addictive, fun, all we talked about. 10 iterations.
C. REVIEW 1: 5 critics play the era, each looks at 5 different things, + an overall review. Then 10 iterations.
D. REVIEW 2: the same again. Then 5 iterations.
E. PACKAGING + TRAILER: gameplay video, store page, somebody tries to sell it.
F. 5 critics on the package, then 2 last iterations.

Rules: an iteration = look at it / play it, name the worst problem, fix it, verify it. No counting of things not checked.
Commit + push at every milestone. Reply in Norwegian. No Meshy spend beyond the approved scope. No secrets.

## Facts that must not be lost
- three.js: with x = east and y = up, NORTH IS -z. (+z north gives a mirrored city. Athens was mirrored until 22 Dec.)
- One scale per era: 1 m = 0.8 units (people are 1.45 units).
- Method: blender/agora.py ([D] = read off a drawing), blender/ortho.py + blender/compare.py lay the drawing over the model;
  the plan is laid over a top-down render of the game.
- blender AO: flat boxes went black; _common.finish() now keeps AO >= 0.62. Models built before that are too dark: rebuild.
