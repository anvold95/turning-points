# street.glb (bikes, birds, road block) and cafe43.glb, from /tmp/pc (python3.11 blender/paris43.py NAME)
OUT=m/street.glb GT=${GT:-/tmp/gt/} node tools/pack_pieces.mjs bk_frame bk_fork bk_wheel bk_crank bk_pedal vt_wheel vt_cab pig_body pig_wing roadblock morris plan 2>&1 | tail -1
OUT=m/cafe43.glb GT=${GT:-/tmp/gt/} node tools/pack_pieces.mjs cafe_t cafe_i chair43 table43 2>&1 | tail -1
