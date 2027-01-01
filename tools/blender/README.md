# Runners for the live race

Blender builds the eight runners without opening its window, and `pack.mjs` makes their files small.

```sh
export TELO_LOOK=/path/to/an/empty/folder OUT=/path/to/another/folder
sh docs/design-rounds/runner-and-cameras/build/fetch.sh          # body, hair, motion (about 330 MB, once)
python3 tools/blender/runners/bibs.py $TELO_LOOK                 # race numbers, needs Pillow
npm ci --prefix tools/blender
for name in you mateo ingrid kenji amara finn rosa omar; do
  BLENDER_USER_RESOURCES=$TELO_LOOK/blender-user blender -b --factory-startup --python-exit-code 1 \
    -P tools/blender/runners/build.py -- $name $OUT
done
node tools/blender/runners/pack.mjs $OUT frontend/projects/world/assets/runners
```

Made with Blender 5.3 and MPFB. One runner takes about half a minute, on the processor only, so it never competes with a render.

| Script | What it does |
| --- | --- |
| `cast.py` | The eight people: body, face, hair, kit, shoes and stride. Change a runner here |
| `body.py` | One continuous body, its face at work, loose fists, and at most four bones a point |
| `gait.py` | One stride of real running, closed into a loop, with both feet held to the ground |
| `kit.py` | Kit cut from the body, run through the stride as cloth, and kept as seven shapes |
| `shoe.py`, `hair.py`, `paint.py` | Shoes and socks, hair and tails, and every colour, normal and occlusion map |
| `checks.py` | Stops the build for a hole, a loose weight, a foot that slips over 2 cm or a joint that collapses |
| `glb.py`, `pack.mjs` | Write the file, then pack it with meshopt and WebP and list it in `runners.json` |

Each file holds three levels of detail on one skeleton of 31 bones, or 36 with a tail: close, `middle` (about 7,000
triangles) and `distant` (about 1,800). Hair is stored as a scalp. The page grows its layers.

## Sources

| Part | Source | Licence |
| --- | --- | --- |
| Body, skin, eyes, teeth, brows, lashes, braid, ponytail | [MakeHuman system assets](https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/), shaped with [MPFB](https://extensions.blender.org/add-ons/mpfb/) | CC0 1.0. MPFB is GPL and only a tool |
| Running: takes 09_01, 09_03, 16_35, 35_22, 35_26 | Carnegie Mellon University motion capture, BVH by Bruce Hahne, [copy](https://github.com/una-dinosauria/cmu-mocap) | Free for research and commercial projects |
| Kit, shoes, socks, scalp hair, beards, bibs, scripts | This project | MIT |

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF
EIA-0196217.
