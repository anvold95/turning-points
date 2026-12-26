# Iteration log
## A. World
A1 Athens, facades. Wrong: Zeus stoa wings 4 columns (6), South Stoa 12 columns (45), Tholos had a porch 400 years too early, Old Bouleuterion faced east (south). Rebuilt 8 buildings from measured drawings; overlay matches on 4.
A2 Athens, plan. Wrong: two scales in one square, a temple 60 years too late, no river, no race track, no law court. Re-laid from PD 873 at one scale.
A3 Athens, orientation. Wrong: whole city was a mirror image. Flipped; checked by laying the plan over a top-down render.
A4 Athens, sections. Wrong: Royal Stoa inner columns were tall Ionic (section PD 1992: Doric, same height as the front, under the ridge, king posts and beams); Zeus stoa returns had 1 column (plan PD 2: 2), side walls too short, no back doors. Rebuilt. Checked: plan overlay docs/athens_plan_check.png.
A5 Paris 1943, Saint-Germain-des-Pres. Wrong: axis north-south (east-west), four corner spirelets that do not exist, nave 26 long (34.7 m), no aisles, transept, choir. New Blender model from Lenoir's section and side elevation; the SIDE overlay (docs/check_sgdp_side.png) then showed the choir 9 m short and the windows 1.8 m off: fixed. Widths across the church are not from a drawing.
A5b Athens bot plays the whole chapter in the new city (ended=true).
A6 Koenigsberg. Wrong: mirrored town; an invisible wall along the whole bank made all seven bridges unreachable in the chapter whose puzzle is the seven bridges; Kneiphof 20 units deep so the cathedral could not fit. Re-laid (east = -x), Kneiphof 57 deep with the Langgasse and Schmiedegasse, new Blender cathedral at the sourced 88.5 / 32.14 / 50.75 m. Its widths and niches are not from a drawing.
A7 Palette, all eras. Wrong: the grade turned brick peach and grass neon. Ochre band no longer touches brick, greens capped, reds capped.
A6b Koenigsberg bot plays the whole chapter in the new town (ended=true).
A8 Cordoba. Wrong: aisles half as wide as the column spacing (really 2.3 times as wide), hall 28 deep, arches from memory. New bay from Camps Cazorla's construction drawing (radii, centres, heights read off, checked side by side), 18 arcades x 32 bays = 576 columns at true scale, instanced; court, minaret, Alcazar, houses and river moved to fit.
A8b Cordoba bot plays the chapter in the true-scale mosque (ended=true).
A9 Carnuntum. Wrong: 6:1 compressed box fort, principia with no court or hall, white sky. Rebuilt in metres (blender/castra.py): curtain, towers, double gate, principia with a walk-in basilica (section checked from the side: aisle end was built full height, corrected), praetorium, hospital, tribunes' houses, granaries, shops, 60 m barracks. Plan from the Becker & Harl / LBI ArchPro survey model: irregular polygon. Legionary widths and the eroded north edge are conjecture. Dialogue changed from tents to the real buildings.
BUG found on the way: the "Pick pocket" button shared id act2 with the activity screen and drew a black slab over the game in every era. Renamed.
A10 Daliang. Wrong: upturned Tang-style eaves (a thousand years early), palace 3.6 m high, city 90 units wide. New: terrace palace after the excavated Xianyang platform no. 6 (11.3 m, hall c. 1000 m2), galleries on every step, climbable stair and hall; straight roofs; 70 courtyard houses, 9 m wall, gates. Elevations are conjecture by type (no measured elevation was reachable). Checked front and side.
A11 Hephaisteion against Dinsmoor's figures: corner bays contracted (2.583/2.413), entablature 20 % lighter, geison length 32.50, antae on the third flank column.
PERF first measurement ever. Athens drew 2.13 M triangles in 676 calls: three.js r147 never culls InstancedMesh, so all 1013 houses were drawn behind the player. Now 0.84 M / 177. Added size culling, near-only shadows at half rate, lighter grass. (Counts, not phone frame rates: there is no phone or GPU here.)
A12 Paris 1791. Wrong: fountain on a round pool with a 4 m pavilion, houses only round the square. New fountain from the engraving Marche des Innocens (Wellcome 30419i): 3.3 m podium, lead lions, fluted basins, paired pilasters, attic, scale dome; 120 x 68 m square, arcaded rue de la Ferronnerie, 14 rows of houses, streets to walk. Rome, Daliang and Paris 1943 bots finish their chapters (ended=true).
A13 Jerusalem and Today. Security fence (3 m, documented for the trial) with a checkpoint, Nachlaot lanes behind the street, larger walking areas. The front of Beit Ha am is still from general photographs, not a measured drawing: NOT verified. Paris 1791 bot ended=true.

## B. Gameplay, Athens (each found by playing it with test/play.py, a hand-driven phone-sized browser)
B1 Unreadable: everything citizens answered was cream text on cream paper; duel, trial and activity screens were dark on dark. All overlays now ink on paper. Checked by screenshot.
B2 No opening: you were dropped in a square with no reason to care. New filmed prologue, four shots with the stakes.
B3 HUD: settings row, coins over the jury number, bars on top of each other. One menu button, stacked bars, hint fades once you walk.
B4 No climax: the ending ("Guilty, hemlock") played BEFORE the jury phase, which could be skipped. New arc: story, win the jurors, trial, ending that shows your verdict beside the real one.
B5 Empty square: 12 people in a city. New throng: 132 people drawn from ten baked poses (blender/throng.py), knots and walkers; step aside for you.
B6 No reason to explore the rebuilt city: ten sights; each is evidence that weakens a matching claim in an argument.
B7 Duel hid the world and the opponent behind a black screen. Now a sheet; Euthyphro stays in view and reacts.
B8 Trial was two numbers on black. Now the men of the city stand round Socrates, you choose a last word (its effect depends on who you have not reached), pebbles fall one by one at the end.
B9 Title was a washed-out list, the character you choose was not visible, and Begin wiped a saved chapter. Rebuilt; Continue is first; Start again asks.
B10 Citizens opened a grid of nine buttons. They now greet you with what they are saying; the unkind choices sit behind "Other ways"; Socrates and others no longer burn out white; no head blocks the camera.
Bot: Athens plays start to verdict to ending (ended=true, verdict recorded).

## C. Review 1 (five critics) and ten iterations

Overall review 1: 5.2 / 10 (first-time player 5, game designer 5.5, art director 5, historian 6.5, mobile QA 4). Strong writing and a real climax; the vote was won too early, choices were decoration, three ordinary actions froze or stranded the game, and the south of the square was a desert.

- C1 First-timer: the opponent's claim first, one right idea needed, choose your own words, sight markers, trial waits for the reader. Checked by playing.
- C2 QA: Build froze the picture (cloned materials); winning a stele locked the game; reloading lost the ending; one tap wiped a finished game; double taps punched people. All fixed; Build, resume and full run checked.
- C3 Design: the vote is no longer won before it starts; duels move votes; a wrong stance costs; people have temperaments; wrong ideas are not greyed out; the last speech shows who is still against you; bribes tempt and can be exposed; losing tells you why. Bot runs now end on both sides of the line.
- C4 Sky: the painted sky had a hard seam in every era. Now wraps. Checked in all eras.
- C5 Other eras: title and first view checked for all; four new filmed openings (Königsberg, Paris 1943, Jerusalem, today); cameras inside walls moved.
- C6 People in the wrong century: Kant wore a tie, Mengzi was Socrates in a Greek cloak, Ibn Rushd a Roman doctor. All now wear their own time and use real walk and talk animation.
- C7 Blind back walls got windows and doors (all terraces, all eras).
- C8 Athens furnished: grass and flowers, leafy planes, ivy, jurors' benches and urns, wooden stands, runners on a laned track, sellers, jars, bronze heroes; glaring ground toned down.
- C9 Duels are filmed face to face. Purse no longer hides behind the vote bar.
- C10 The closing question can be answered, and answers back. All nine eras run to the end with the bot.

## D. Review 2 (five critics) and five iterations

Overall review 2: 6.2 / 10 (first-time player 6, art director 6, game designer 6, historian 7, mobile QA 6), up from 5.2. Two of the scores were given before the new brushwork.

- D1 Brushwork: strokes looked like wood grain because the stroke direction was rotated round the world's origin. Each dab now has its own place, slant and edge. Higher horizon, Socrates large on the title, whites keep their form, shops rebuilt.
- D2 Argument: replies fit what you did (10 different), text waits for a tap, hints stay readable, every wrong line is now plausible, evidence no longer wins the argument by itself, Meletus wins jurors back every second conversation, the majority is announced.
- D3 Trial and ending: Meletus' charge and cross-examination, five hold-outs shown and scored, a closing scene with Socrates for each verdict, the history after your own result, replay really resets and reshuffles claims and temperaments.
- D4 History: amnesty instead of "looking for someone to blame", one false contradiction removed, jurors' roles, ten heroes, obols, and a full list of what is invented.
- D5 QA: timeline scrolls on small phones, "Start again" cannot be double-tapped, the trial always starts at zero, reload keeps the closing votes, sticky Expose button, crossed-out wrong answers, duel resumes at the current round, puzzles can be left or played without a clock, fonts hosted with the game. Bot: Athens, Daliang and Today end; Athens can be lost.

## E. Package
Icon, install metadata, hosted fonts, trailer filmed frame by frame in the real game with synthesised music (`film/`), store page (`about.html`). A seller tried to sell it: the first argument came too late, one false number, a relative link preview.

## F. Package review (five critics) and two last iterations
Scores: teenager 5, trailer editor 6, page editor 7, teacher 6, games editor 5.5. Average 5.9.

- F1 Trailer recut from 56 to 43 s: "Athens wants him dead" first, one argument with its real number of steps, four places instead of eight, the vote from six arguments actually played (five won, one lost), an address at the end. The first cut had used a weakened opponent and preset opinions; both are gone.
- F2 Page and product: claims corrected, readable text on phones, taller pictures, lesson sheet (`lesson.html`), classroom version (`?class=1`, checked: no hitting, stealing, bribes, dice or wine), three.js hosted here (checked: no request leaves the site), sources and guesses listed for every chapter.

Not tested: real phones, real players' time, sound by ear.

## G. How people move
Seen by filming each kind of walker from the side and measuring how fast a foot slides while it carries the body (`test/slip.js`).

- Crowd: was six held poses shown ten times a second. Now a baked table of walk, idle, talk and a real run, blended on the GPU (`blender/vat.py`, `_throng.js`). Steps follow the ground covered; people turn before they set off, keep to the right and rest at the end of a street.
- Citizens: walked about 35 % faster than their legs. Now 3-10 % slide. They gather speed, and take steps to turn.
- Named people without a skeleton (Socrates, Euthyphro, the water-carrier, the guard): hopped. Now planted feet, a hem that follows, and nods on the stress of what they say. The head follows you first, the body only when it must.
- Player: slide 8 % running, 10 % walking. Standing still used to be one frame of the walk, on one leg; now a real idle, moved over from the citizens' skeleton.
- Bot: all nine eras end.

## H. Solid worlds, hands, water, playing together (23 Dec)
- **Heads**: three faults on top of each other. The shared standing clip looks round 130 degrees each way (now a fifth of that); the turn towards the player and the breathing were added every frame and not taken off cleanly (now laid on top and restored). `test/heads.js` measures it: the player went from over 200 degrees to about 40.
- **Solid**: `tools/bake_col.py` measures everything between knee and chest height in each world from its own geometry and writes `m/col_<era>.json`. Between 5 % (Athens) and 51 % (Jerusalem, today) of what is solid could be walked through before. The check also floods the map from the start and lists any goal that can no longer be reached: none.
- **People** walk round things and each other and are eased apart when they overlap (`test/crowd.js`: 0 overlaps, 0 in walls among the townspeople in Athens, Liang, Rome).
- **Liang**: the distant hill lay over the town; terrain is now pressed flat under every walkable area.
- **Push and hit** are buttons again (also G and F), on anybody nearby, not only the named townspeople. The contact shadow stays on the ground in a jump.
- **Socrates, Euthyphro, the water-carrier and the guard** have real skeletons (Meshy auto-rig, 20 credits; own skin weights in `blender/regrig.py`).
- **Water** (`_water.js`): runs, glitters, rings and splashes; falling sheets fall. The fountain's lions are sculpted (`blender/lion.py`).
- **Play together** (`_multi.js`): up to six, phone to phone (WebRTC, PeerJS for the introduction). `test/multi.py` runs two players against a local PeerJS server: join, see, talk, build, win over, push, travel on together. Not yet tried over the real internet or between real phones. Not offered in classroom mode.
- **Your look** (`_look.js`): skin, hair, eyes, top and trousers in colours, at the start and from the menu; friends see it. The part maps come from `tools/bake_skin.py`.
- **Lift and throw** (`_lift.js`, `test/lift.js`): townspeople, the crowd, the thinkers and other players. They land, lie, get up and go back; a player who is carried can jump free, and cannot be lifted again for two and a half seconds.

## I. More than arguments (23 Dec)
The owner: "It can’t be only walking about persuading people." The first design document asked for ideas used on the world, sneaking, investigating, a problem going wrong right now. Built for Athens:
- **Missions** (`_mission.js`, `_mathens.js`, `test/missions.js` plays all five through their buttons): a chase (catch the boy, carry him back, decide what is just), a fire (carry the old man out, fetch water in the stream; people you have won over come and help), a footrace (two feet, a rhythm), a night walk past torches (light computed on the real surfaces; a hood halves how far they see; a thrown jar draws them off), and a broken herm (five traces, then three blanks to fill in; only "two of three are right" is told).
- **Focus** (`_focus.js`): each opens with a short filmed shot, the camera leans in on what matters, edges darken, bystanders fall silent, time slows at the decisive moment.
- **Dice** (`_dice.js`, `test/dice.js`): real falling dice on a board between two faces. 228 dice counted: 32 39 37 40 39 41.
- **Things** can be lifted, carried and thrown; jars break.
- **Places** (`_place.js`): pieces that stand together become a stoa, a garden, a symposium or a square, and each does something.
- **Cloak** (`_cloak.js`): 210 points of cloth hung from the shoulders, a sewn hood.
- **Heads, again**: the crowd is baked (`blender/vat.py`) and still had the old standing clip: its heads went all the way round, 360 degrees. Rebaked, now under 47 for all 18 figures (`test/crowd_heads.py`).
- **Review of our own film**: the boy did not run, you and the thief both left the picture when the chase began (the camera's lean is now limited so you never do), the night walk went the wrong way, the dice floated and your own die fell outside the frame. Rebuilt: a running opening shot, a leather dice cup with loose dice inside it (shake it, tip it), hands that grip (`armTo`: shoulder, elbow and wrist solved together), torches held up by the guards, a light to walk towards, carried people who kick.

## J. Moves made by hand in Blender (23 Dec, evening)
- `blender/anim.py` + `blender/moves.py` key 48 moves on one skeleton (reach, heave, stop, up, settle; throws with a step and follow-through; flying; three falls and ways up; blows) and write `m/anim.json`. `SHOW=lift_over+ride_over_swim python3.11 blender/anim.py` draws a strip.
- `_anim.js` lays them on any figure: whole body or from the waist up over walking, mirrored, faded. `_lift.js`: five ways to carry people, three for jars, picked by who it is and what they think of you; 14 ways to be carried that change on the way.
- People in the crowd get a real body while you carry them. Knocked-down townspeople fall and get up with the same moves.
- Found by `test/moves.js`: the person carried pushed the player along at 18 units a second (collision). Fixed.
- After the player's own screenshots: hands held air and bodies lay up to 19 cm in the ground. The carry across the shoulders cannot work with heads this wide: replaced by a piggyback (four ways to ride, thrown as a judo throw). Hands are now solved against the bones of whoever is carried (`lfGrip`), jars too; lying bodies rest on the lowest point of their skin (`aniLow`). `test/sink.js` measures it. New amphora with handles and meander.

## K. One night: speed, a home, a city that goes on, sixteen missions, five players (24 Dec)
- **Speed**: Athens 42 → 20 MB (less on phones); static things drawn together; shaders warmed up before you see them; the picture adapts to the phone in five steps (`_perf.js`). Numbers are from this machine, not from a phone.
- **Home** (`_home.js`, `blender/home.py`): the school follows the real clock. Residents walk, talk, sleep, quarrel and remember. House, library and gathering place grow in four stages, built in front of you with stones earned in the ages.
- **Missions in every age** (`_meras.js` on `_mkit.js`, played by `test/eramissions.js`): the child at the well and the king's ox (Mengzi), triage and the emperor's lost page (Rome), books out of the fire and the false copy (Córdoba), the seven bridges and Kant's walk (Königsberg), Olympe's posters and twelve loaves (Paris 1791), leaflets and the right stranger (Paris 1943), the sentences in which nobody does anything and the last flight (Jerusalem), Kai's round and the hedgehogs (today).
- **The city goes on** (`_alive.js`, `test/alive.js`): eight street events near you every minute or two; helping gives a stone and is talked about. What you do wrong is seen; a guard comes: pay, argue, bribe, run, or pull up a hood.
- **Five simulated players** (`test/roles.js`: impatient, explorer, troublemaker, builder, first-timer) tap only what a finger could really hit. They found what every earlier test had missed, because those pressed buttons from code:
  - the button that ends each round of a debate **could not be tapped at all**
  - a quick double tap in a debate could leave it with no way on
  - your own head stood in front of your opponent
  - talking to somebody while building left the building buttons on screen, even through the trial
  - people pushed you aside half a metre in one frame
- **Light**: the sun's shadows were almost invisible in the painted look. They are now cool, brushed shadows on the ground.
- Set shots turn away from walls; people step out of the line between you and the camera; speech bubbles stay on the screen.

## L. A bigger city, things of your own, and friends (24 Dec, day)
- **Jerusalem 1961 and New York** rebuilt in Blender (`blender/jeru.py`, `blender/nyc.py`); 13 building materials, ready-made places, furniture that can be used (`_build.js`, `blender/pieces.py`).
- **Doors** (`_inside.js`, `_rooms.js`): five houses in every age, fifteen plans (courtyard, cellar, hall, attic, bar, press…) with names of their own; keys, finds, four clues in every age that can be argued with (`_clues.js`). **Focus** (`_sense.js`) shows what is near.
- **The bag** (`_bag.js`, `blender/things.py`): 27 things to wear, hold, eat, plant, give, sell. A thing is cheap where it is made and dear elsewhere. A present every day at the school; Pandora's jar in Athens once you have heard the story.
- **Map and story** (`_map.js`): the map is the city drawn from above from the real models. A light on the ground leads round the houses to the next step.
- **Traffic** (`_traffic.js`): drivers need a moment to brake and can hit you; people wait at the kerb. 90 seconds in New York, 105 people, 11 cars: nobody inside a car.
- **Together** (`_together.js`, `test/together.py`): ask, agree, arrive in the same room with the same code; visit a friend's school; swap things.
- **Controller and keys** (`_pad.js`, `test/pad.js` plays intro, walking, bag, menu, map, building and a conversation with a make-believe controller). Not tried on a real Xbox.
- **People** (`_people.js`): skin, hair and clothes differ for everybody. First try split colours across the head; now a mask per figure (`m/reg_*.webp`, made with `tools/dye_regions.js`). The simple crowd figures had torn faces: `blender/vat.py` now leaves the face alone.
- **Found by the player, not by the tests**: guards spinning when they reached somebody carrying a person (`test/guard_carry.js`), being pushed by the person you carry, cars sideways, torn faces in the crowd.
- 315 Meshy credits: seven guards, a woman of Liang, a child (`tools/meshy_body.sh`, `tools/borrow.py`).

## M. The story is played (24 December, evening)
The main story of every age is now a chain of beats in `_play.js` (table `PLAYS`): people talk in short bubbles while you walk together, you answer by stepping into a ring on the ground, the missions are steps of the story, and an idea is given for something you did. The crowd at the end works the same way: ask, step onto the idea that answers, and those you win over walk behind you. The long conversations are still there for whoever stops and talks.
`test/story.js` walks through an age from start to crowd. Missions are started for real there, but then ended by the test.
The game can be kept on the device (`_app.js`, `sw.js`, made by `tools/mk_sw.py`; `test/offline.py` plays with the server switched off).

## N. Painted horizons and your own land (25 Dec 2026)
- Nine painted panoramas (`m/pano_<age>.webp`), turned so that hills and sea lie in the right direction (`PANR` in `_far.js`).
- The garden outside time now lies in a country of about 940 x 940 m (`_land.js`): a height formula, drawn as a tree of tiles; only changes are saved (`tp-land`).
- `_vox.js`: digging in three dimensions (surface nets in blocks of 16), veins of ore, caves found by digging, three cave mouths.
- `_craft.js`: materials, tools, recipes, workshop, building skills taught by the story of each age (`TECH`).
- `_shape.js`: shaping tools, seamless masonry, foundations, aiming; finger, mouse and keyboard, Xbox and PlayStation controllers.
- Models: `blender/land.py` -> `m/land.glb`; moves chop, mine and dig in `blender/moves.py`.

## O. Survival, arms and the paint match (25 Dec 2026, evening)
- `_surv.js`: survival mode, weapons taught by the story, wolves (`blender/wolf.py` -> `m/wolf.glb`, fur drawn in layers), four villages, raids, prisoners, your own village, fights between friends when the host allows it (`test/pvp.py`).
- `_hew.js`: breaking what is built, loose materials on the ground, lava. `_aim.js`: shoulder camera, sights, recoil, reloading.
- `_match.js`: four against four with computer players in a walled town laid out by `arena.txt` (`m/arena.glb`). `_gear.js`: helmets, vests, mail, furs (`m/gear.glb`).
- `_real.js`: in survival animals and people can die, built things can be shot, burnt and blown up, fire spreads (wood, trees, grass, with the wind), powder kegs dig craters, loose things slide, fall and break, felled trees crush. New movements: eat, pickup, sow, tend, reload, climb, work, beat. `tools/land_pack.sh` packs the land models.

## P. Animals, fire, weight (26 Dec)
- Sheep, goats and hens are real figures (`blender/beast.py`): skeleton, wool/hair/feathers, walk, trot, run, graze, call, hurt, fall. They steer round each other, flee as a flock and never slide sideways.
- `_fx.js`: all flames, smoke, embers and blasts in one draw call. Burning things char and glow in the cracks (`BURNU` in `_illu.js`). Fire keeps its colour at night (`fm` in `_post.js`).
- `_body.js`: lean, bank, breath, weight shift, feet on uneven ground, tuck and spread in the air, knees that give on landing, dust.
- Not checked: real iPhone, frame rate on a real device, fire shared between friends.

## Q. The paint match with friends (26 Dec)
- `_mnet.js`: the host keeps the match; friends send place, weapon, hits (`me`, `ht`, `pl`, `df`), the host sends rounds, places twelve times a second, hits and the end (`rd`, `ss`, `hp`, `plant`, `boom`, `end`, `over`). Your own side is always team 0 and blue on your own phone (`SK.flip`).
- Up to five friends on either side, the computer fills the rest; somebody who comes late is in from the next round, somebody who leaves is replaced at once.
- `test/match.py` (also with `LATE=1`) plays it between two browsers. Not tried: more than two real phones, a slow network.

## R. A world that goes on, and everything can be changed (26 Dec)
- `_goes.js`: the clock (`home0().ck`), sleeping in a bed or tent, up to fifteen extra villages that are founded and built while you are there or away, population choice. `_buddy.js`: pretend players for testing, who come in through the same door as a friend (`mpGot`).
- `_cave.js`: your own figure is hidden when the camera is in your eyes; one bite down per press; a shaft can be climbed. The grass that follows you was once cut into fixed plots on loading (`splTick`), which is why it stayed over holes.
- `_design.js`: one sheet (`dsOpen`) for all changes, and colours in the material name: `plaster~wall~trim~roof`.
- `_param.js`, `_decor.js`, `_atelier.js`, `_studio.js`: pieces that carry their own drawing in their name (`xw|` walls, windows and doors, `xr|` roofs, `xb|` shapes, `xl|` lamps, `xa|` pictures and rugs, `xf|` furniture). They are saved, shared, burnt and torn down like any other piece. Pictures are 40 by 40 in sixteen colours, packed into the name.
- `_ride.js`, `blender/wheels.py`: golf cart, small car, pick-up, sports car. Four springs, grip by ground and tyre. `_road.js`: roads drawn with a finger. Lamps, fires and headlights light the night (`lampPools`).
- `_wardrobe.js`: hats, glasses, things on your back, any colour; weapons and tools. The match sets weapon values itself: read the unimproved ones with `wpRaw`.
- `_same.js`: animals, people and new villages stand in the same place for friends.
- Tests: `test/land_together.py` covers pieces, roads, cars, clothes, clock and animals between two browsers. Not tried: real phones, frame rate with many own pieces, real controllers in cars.

## S. Water, wheels, rock and ice (26 December)
- Swimming, diving and breath; sprint; cars that can be tuned, with a boost; tyres that really slide; a sled to pull or slide on; people in the back of the pick-up.
- Whatever a car hits is thrown by that very push: people with loose limbs, animals that tumble and get up, things that fly, trees that go over. Roads carry you.
- People no longer follow you: they talk to each other, rest, eat, look at the water, and say hello once.
- Building on foot: the shelf folds away, stick and jump come back.
- Ore lies in veins, with clues above it and flakes of gold in the river. Caves have brooks, crystals, old mines and lava. Down there: a compass, a wider view, joints in the rock.
- The land goes on outside the old one, different in every world: a fjord with falls, a glacier with a lake of bergs, and mesas, stone pillars or craters.
