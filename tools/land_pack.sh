# packs every model of your own land, and the sheet of small pictures (/tmp/pc must hold all of them: python3.11 blender/land.py NAME)
N="block slab logs turf cobble ramp beam post deck stairs rail drystone bigarch horseshoe vault stepgable bridge buttress steelframe bracket wheel wheel_f bench_w kiln forge sign well torch campfire palisade tower hut banner w_club w_spear w_xbow w_sword w_bow w_musket w_pistol w_rifle w_net keg w_torch w_bazooka w_nun"
X="oak oak2 pine birch sapling stump log rk1 rk2 rkiron rkcopper rkcoal rklime rkmarble reed t_axe t_pick t_shovel t_hammer wheat1 wheat2 sheep_b goat_b hen_b leg_s leg_g leg_h bobber t_rod fish w_arrow net grave gc_body gc_seat gc_wheel_st gc_column gc_roof gc_roofl gc_glass gc_back gc_bed gc_bags gc_w1 gc_w2 gc_w3 gc_bar gc_bull gc_flag cs_body cp_body cr_body cs_top cp_top cs_open cr_top cr_wing cs_rack sl_body stalg stalt crys1 crys2 mprop cw_1 cw_2 cw_3 cw_4 w_rocket"
OUT=m/land.glb GT=${GT:-/tmp/gt/} node tools/pack_pieces.mjs $N $X 2>/dev/null | tail -1
[ -n "$1" ] && timeout 100 python3.11 blender/piece_icons.py $1 >/dev/null 2>&1
python3 - $N <<'E'
import sys
from PIL import Image
L=sys.argv[1:];S=Image.new('RGBA',(8*116,-(-len(L)//8)*116))
for i,n in enumerate(L):S.paste(Image.open(f'/tmp/pi/{n}.png').convert('RGBA').resize((116,116),Image.LANCZOS),(i%8*116,i//8*116))
S.save('m/pieces2.webp',quality=88)
E
