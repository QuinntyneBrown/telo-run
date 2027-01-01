#!/bin/sh
# Fetch the base body, its CC0 assets and the running takes into $TELO_LOOK. Nothing here is committed.
set -eu
: "${TELO_LOOK:?Set TELO_LOOK to an empty folder}"
export BLENDER_USER_RESOURCES="$TELO_LOOK/blender-user"
mkdir -p "$BLENDER_USER_RESOURCES" "$TELO_LOOK/dl/cmu" "$TELO_LOOK/dl/sys"
blender --online-mode --command extension install mpfb --sync --enable
curl -fL --retry 5 -C - -o "$TELO_LOOK/dl/sysassets.zip" https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
unzip -q -o "$TELO_LOOK/dl/sysassets.zip" -d "$TELO_LOOK/dl/sys"
for t in 009/09_01 009/09_03 016/16_35 035/35_22 035/35_26; do
  curl -fsS -o "$TELO_LOOK/dl/cmu/${t#*/}.bvh" "https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/$t.bvh"
done
python3 "$(dirname "$0")/bibs.py" "$TELO_LOOK"
