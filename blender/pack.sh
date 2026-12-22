#!/bin/sh
# pack.sh raw.glb out-name  : weld + meshopt into m/
cd "$(dirname "$0")/.."; R=$(pwd); T=/tmp/pk_$2
(cd /tmp && npx -y @gltf-transform/cli@4 weld $R/$1 $T.w.glb >/dev/null 2>&1 && npx -y @gltf-transform/cli@4 meshopt $T.w.glb $T.glb >/dev/null 2>&1) && cp $T.glb m/$2.glb && rm -f $1 && ls -la m/$2.glb | awk '{print $5,$9}'
