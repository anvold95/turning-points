#!/bin/sh
# The Athenian stoas, modelled in Blender in game units, compressed for the web.
cd "$(dirname "$0")/.."; R=$(pwd)
b(){ NAME=$1 LEN=$2 DEPTH=$3 N=$4 WALL=$5 python3.11 blender/stoa.py >/dev/null 2>&1
  (cd /tmp && npx -y @gltf-transform/cli@4 weld $R/m/_raw_$1.glb /tmp/_w.glb >/dev/null 2>&1 && npx -y @gltf-transform/cli@4 meshopt /tmp/_w.glb $R/m/$1.glb >/dev/null 2>&1) && rm -f m/_raw_$1.glb; ls -la m/$1.glb | awk '{print $5, $9}'; }
b stoa_basileios 12 6 6 0.78,0.42,0.30
b stoa_zeus 20 7 9 0.80,0.46,0.32
b stoa_poikile 22 7 10 0.55,0.70,0.84
b stoa_south 28 7 12 0.80,0.62,0.44
