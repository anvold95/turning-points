#!/bin/sh
# Build the Paris building variants in Blender and compress them for the web (weld + meshopt).
cd "$(dirname "$0")/.."; R=$(pwd)
build(){ NAME=$1 BAYS=$2 FLOORS=$3 SHOP=$4 python3.11 blender/haussmann.py >/dev/null 2>&1
  (cd /tmp && npx -y @gltf-transform/cli@4 weld $R/m/_raw_$1.glb /tmp/_w.glb >/dev/null 2>&1 && npx -y @gltf-transform/cli@4 meshopt /tmp/_w.glb $R/m/$1.glb >/dev/null 2>&1) && rm -f m/_raw_$1.glb; ls -la m/$1.glb | awk '{print $5, $9}'; }
build haussmann_flore 7 6 flore
build hm3_shop 3 6 shop
build hm3_none 3 6 none
build hm5_shop 5 6 shop
build hm5_none 5 5 none
