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
