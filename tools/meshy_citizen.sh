#!/bin/bash
# Full Meshy chain for one crowd figure: preview (A-pose) -> refine -> rig -> idle/talk/cheer/angry clips -> m/<name>.json
# usage: tools/meshy_citizen.sh <name> "<prompt>"      (about 47 credits; needs `meshy auth login` first)
export NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=${NODE_EXTRA_CA_CERTS:-/root/.ccr/ca-bundle.crt} NODE_NO_WARNINGS=1
cd "$(dirname "$0")/.."; M="npm exec --yes --package=meshy-cli@0.4.0 -- meshy"; W=$PWD/meshy_output; mkdir -p $W; n=$1; F="--output-schema v1 --format json --no-update-check"
STYLE="chibi toy figure, big round head, small body, friendly face, stylized hand-painted cartoon style, clean simple shapes, full body, standing, bare hands empty"
tid(){ python3 -c "import sys,json;j=json.load(sys.stdin);print(((j.get('result') or {}).get('submission') or {}).get('task_id') or '');sys.stderr.write(str(j.get('error'))+'\n')"; }
ok(){ python3 -c "import sys,json;j=json.load(open('$1'));t=(j.get('result') or {}).get('task') or j;sys.exit(0 if t.get('status')=='SUCCEEDED' else 1)"; }
P=$($M text-to-3d create --mode preview --prompt "$2, $STYLE" --pose-mode a-pose --data '{"should_remesh":true,"target_polycount":12000,"topology":"triangle"}' --async --workspace $W $F 2>/dev/null | tid); echo "$n preview $P"; [ -z "$P" ] && exit 1
$M text-to-3d wait $P --timeout 1200 --save-json $W/$n.preview.json $F >/dev/null 2>&1; ok $W/$n.preview.json || { echo "$n preview FAILED"; exit 1; }
R=$($M text-to-3d create --mode refine --preview-task-id $P --enable-pbr false --texture-resolution 2k --target-formats glb --async --workspace $W $F 2>/dev/null | tid); echo "$n refine $R"; [ -z "$R" ] && exit 1
$M text-to-3d wait $R --timeout 1200 --save-json $W/$n.refine.json $F >/dev/null 2>&1; ok $W/$n.refine.json || { echo "$n refine FAILED"; exit 1; }
G=$($M rigging create --input-task-id $R --height-meters 1.4 --async --workspace $W $F 2>/dev/null | tid); echo "$n rig $G"; [ -z "$G" ] && exit 1
$M rigging wait $G --timeout 1200 --save-json $W/$n.rig.json $F >/dev/null 2>&1; ok $W/$n.rig.json || { echo "$n rig FAILED"; exit 1; }
$M download --task-json $W/$n.rig.json --asset result.rigged_character_glb_url --output $W/$n.rigged.glb --workspace $W $F >/dev/null 2>&1
$M download --task-json $W/$n.rig.json --asset result.basic_animations.walking_glb_url --output $W/$n.walking.glb --workspace $W $F >/dev/null 2>&1
CL="walk=$W/$n.walking.glb"
for a in 0:idle 313:talk 59:cheer 311:angry; do
  A=$($M animate create --rig-task-id $G --action-id ${a%%:*} --async --workspace $W $F 2>/dev/null | tid); [ -z "$A" ] && { echo "$n ${a##*:} submit FAILED"; continue; }
  $M animate wait $A --timeout 900 --save-json $W/$n.${a##*:}.json $F >/dev/null 2>&1
  $M download --task-json $W/$n.${a##*:}.json --asset result.animation_glb_url --output $W/$n.${a##*:}.glb --workspace $W $F >/dev/null 2>&1 && CL="$CL ${a##*:}=$W/$n.${a##*:}.glb"
done
python3 tools/glb2m.py $W/$n.rigged.glb $n $CL && echo "$n done"
