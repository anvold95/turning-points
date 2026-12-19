#!/bin/bash
# Meshy chain for one static prop: preview -> refine -> m/<name>.json   (about 30 credits)
# usage: tools/meshy_prop.sh <name> "<prompt>"
export NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=${NODE_EXTRA_CA_CERTS:-/root/.ccr/ca-bundle.crt} NODE_NO_WARNINGS=1
cd "$(dirname "$0")/.."; M="npm exec --yes --package=meshy-cli@0.4.0 -- meshy"; W=$PWD/meshy_output; mkdir -p $W; n=$1; F="--output-schema v1 --format json --no-update-check"
STYLE="stylized hand-painted cartoon game asset, toy diorama look, clean simple chunky shapes, single object on plain background"
tid(){ python3 -c "import sys,json;j=json.load(sys.stdin);print(((j.get('result') or {}).get('submission') or {}).get('task_id') or '');sys.stderr.write(str(j.get('error'))+'\n')"; }
ok(){ python3 -c "import sys,json;j=json.load(open('$1'));t=(j.get('result') or {}).get('task') or j;sys.exit(0 if t.get('status')=='SUCCEEDED' else 1)"; }
P=$($M text-to-3d create --mode preview --prompt "$2, $STYLE" --data '{"should_remesh":true,"target_polycount":9000,"topology":"triangle"}' --async --workspace $W $F 2>/dev/null | tid); echo "$n preview $P"; [ -z "$P" ] && exit 1
$M text-to-3d wait $P --timeout 1200 --save-json $W/$n.preview.json $F >/dev/null 2>&1; ok $W/$n.preview.json || { echo "$n preview FAILED"; exit 1; }
R=$($M text-to-3d create --mode refine --preview-task-id $P --enable-pbr false --texture-resolution 2k --target-formats glb --async --workspace $W $F 2>/dev/null | tid); echo "$n refine $R"; [ -z "$R" ] && exit 1
$M text-to-3d wait $R --timeout 1200 --save-json $W/$n.refine.json $F >/dev/null 2>&1; ok $W/$n.refine.json || { echo "$n refine FAILED"; exit 1; }
$M download --task-json $W/$n.refine.json --asset model_urls.glb --output $W/$n.glb --workspace $W $F >/dev/null 2>&1
python3 tools/glb2m.py $W/$n.glb $n && echo "$n done"
