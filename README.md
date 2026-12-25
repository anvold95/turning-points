# The Turning Points

A 3D browser game for phones in which you travel through moments when philosophy changed course. Each era is a small walkable world. In it you talk to thinkers, debate people by catching contradictions, take on claims posted around the world, play short activities and recruit thinkers to your own school.

Play: https://anvold95.github.io/turning-points/ · About and trailer: `about.html` · Lesson sheet: `lesson.html` · Classroom version: `index.html?class=1`

It is plain Three.js r147, served from `vendor/three` (nothing is loaded from other sites). There is no bundler: every era is a static HTML page plus a few JS files.

## Eras

| # | Page | Era | Thinkers |
|---|------|-----|----------|
| I | `index.html` | Athens, 399 BC | Socrates, Euthyphro, Plato |
| II | `liang.html` | Daliang, 320 BC | Mengzi, Zhuangzi (Confucius' ideas) |
| III | `rome.html` | Carnuntum, AD 171 | Marcus Aurelius, Galen |
| IV | `cordoba.html` | Córdoba, 1180 | Ibn Rushd |
| V | `konigsberg.html` | Königsberg, 1784 | Kant, Hamann |
| VI | `paris1791.html` | Paris, 1791 | Olympe de Gouges, Condorcet |
| VII | `paris1943.html` | Paris, 1943 | Beauvoir, Sartre, Camus |
| VIII | `jerusalem.html` | Jerusalem, 1961 | Arendt, Buber |
| IX | `today.html` | Today | Le Guin, Latour, Haraway |
| ✦ | `school.html` | Your School (hub) | everyone you recruited, plus the Symposium boss |

## How it is built

- `_engine_raw.js` + `boot.js` are the core: player, camera, dialogue, cards, building mode, saving and the era menu.
- `mk_engine.py` builds **`engine.js`**. It applies patches, holds the per-era light presets (`LP`), and at the end runs `mk_world.py`.
- `mk_world.py` contains many small asserted string patches. It inlines the world modules:
  - `_world.js`: materials, the batching system `B()/bbox()/bflush()`, trees, grass, hills
  - `_facade.js`: buildings with real window openings, via `bldg()` and the `STY` styles
  - `_car.js`, `_doric.js`
  - `_sky.js`: sky, PMREM and parallax occlusion mapping
  - `_post.js`: bloom, ACES grading, depth of field and sun rays
  - gameplay modules: `_duel.js`, `_claims.js`, `_activity.js`, `_side.js`, `_crowd.js`
  - `_sound.js`: all sound, synthesised in WebAudio. One entry per era in `SND_ERAS` (instrument, mode, way of playing, ambience); speaker voice blips, footsteps per surface, stings, `Snd.tension()` and `Snd.crowd()`
  - `_citizens.js`: the living square. Rigged Meshy figures (`m/cit_*.json`, clips `walk idle talk cheer angry`) walk between `spots`, pair up to chat, greet you and gossip in speech bubbles; configured per era in `citizens:{…}`. Each carries an opinion in [-1,1]
  - `_sway.js`: the core loop. Every citizen holds a claim with one weak point; pick the idea card that fits it and they change their mind (those nearby shift too). Each try costs a pip of the clock; when it is empty the crisis is decided by the mood you made and stored in `PROFILE.flags[era]`. Configured per era in `crisis:{…}` (see the header of the file)
  - `_puppet.js`: skins the static chibi figures when they load (body, torso, head, two feet) so they breathe, turn their head to you, nod, shake and walk. `emote(id,kind)` plays `nod`, `no`, `jump`, `tilt`, `recoil`, `cheer`; a node can set `emo:"…"`
- `mkpage.py` writes each era's HTML shell from `_shell_head.html`/`_shell_tail.html`.
- `<era>.js` holds each era as one object: cards, nodes (the dialogue graph), npcs, duels, claims, activities, side thinkers, `build(H)` (the world geometry) and `startNode`.
- `m/` holds the Meshy chibi figures as glTF JSON with base64 buffers, plus their textures. They are loaded by `loadModel` (the artifact host cannot `fetch(data:)`).

New Meshy figures: generate in A-pose, rig, buy the clips, then `python3 tools/glb2m.py rigged.glb <name> walk=walking.glb idle=idle.glb …` packs them into `m/`.

Rebuild:

```
python3 mk_engine.py
python3 mkpage.py athens=index.html liang=liang.html rome=rome.html cordoba=cordoba.html konigsberg=konigsberg.html paris1791=paris1791.html paris1943=paris1943.html jerusalem=jerusalem.html today=today.html school=school.html
python3 -m http.server 8000   # then open http://localhost:8000
```

## The story, the app
- `_play.js`: the main story of each age as a chain of beats (table `PLAYS`): walk together, answer by stepping into a ring, missions as story steps, ideas given for deeds. `test/story.js` plays it.
- `_way.js`: the paper crane (`m/crane.glb`, from `blender/things.py g_crane g_wing`) and the golden soles that show the way.
- `_app.js` + `sw.js`: the game kept on the device. `sw.js` is written by `tools/mk_sw.py` at every build; never edit it by hand.
- Figures are made with `blender/` (things, crowd) and packed with `tools/pack.mjs` / `tools/pack_pieces.mjs`.

## The light version
`LITE` (`_engine_raw.js`): smaller textures, 720p, fewer people in the crowd. Chosen by itself on an Xbox, or where the page went down while starting; by hand with `?lite=1` / `?lite=0` or Menu > App & picture. `test/lite.py` checks the choice. The realistic look is gone: no relief or gloss maps are loaded any more.

## Tests

The tests are Playwright scripts with headless Chromium (software rendering, so a run takes a few minutes).

```
pip install playwright
cd test && npm i --no-save three@0.147.0 && cd ..
python3 test/probe.py index.html test/p3.js athens_end.png
```

- `test/probe.py <page> <script.js> [out.png] [--scale 2] [--shots 3 --gap 400]` loads a page at 390×780, runs a script inside it and saves screenshots to `test/shots/`. Paths are relative to the repo; `TP_ROOT`, `TP_THREE`, `TP_CHROME`, `TP_OUT` override them.
- `test/p3.js` is a play-through bot. It solves every duel and prints `ended=true` when the chapter is complete.
- `test/p6.js` teleports the camera for screenshots, using `__dbg.tp(x,z,rot)`.
- `test/sway.js` plays the crisis to its verdict (`window.__WRONG=n` makes n wrong picks).
- `test/pup.js` starts a conversation with an NPC and plays an emote; it reports how each figure was skinned.
- `test/snd.js` measures the level of the sound bus (a headless test cannot listen); `test/snd_pitch.js` checks that the instruments are in tune.
- `window.__dbg` exposes the scene, camera, NPCs, `tp`, `st`, `Snd`, `emote` and more.
- The other scripts in `test/` are older one-off helpers and still carry hard-coded paths.

## Save data

The game saves to localStorage:
- `tp-profile` holds the character, cards and insight.
- `tp-<era>` holds followers, stage, claims, activities and duels.

## Status / what's next

See `DESIGN.md`. The short version: it works and it teaches, but it is **not yet immersive or compelling**.

## Your own land
Outside the garden of your school lies almost a square kilometre that is yours: fell, dig (in every direction), shape, sow, fish, keep animals, build in several storeys, and choose who lives where. The story of each age teaches a building skill. Files: `_land.js`, `_vox.js`, `_craft.js`, `_shape.js`, `_folk.js`, `_farm.js`; models in `blender/land.py`.
