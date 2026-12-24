# every buildable piece -> m/pieces.glb (one node per piece) ; python3.11 blender/piece_icons.py makes the pictures for the menu
cd "$(dirname "$0")"; L="wall door window archway half column gable roof flat dome awning floor steps stage fence bench stool table longtable rug cushions brazier lamp lanterns candles tree lemon cypress flowers hedge pergola fountain pond amphora shelf lectern board globe telescope bell drum swing_f swing_s blanket catapult catapult_s chess flag plinth tent"
echo ${@:-$L} | tr ' ' '\n' | xargs -P 2 -I{} sh -c 'rm -f /tmp/pc/{}.glb; timeout 300 python3.11 pieces.py {} > /tmp/pc_{}.log 2>&1; [ -f /tmp/pc/{}.glb ] || { echo "FAIL {}"; grep -i error /tmp/pc_{}.log | tail -1; }'
cd .. && GT=/tmp/gt/ node tools/pack_pieces.mjs $L
