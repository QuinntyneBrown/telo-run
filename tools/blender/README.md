# Runners for the live race

Blender builds the eight runners without opening its window, and `pack.mjs` makes their files small.

```sh
export TELO_LOOK=/path/to/an/empty/folder OUT=/path/to/another/folder
sh docs/design-rounds/runner-and-cameras/build/fetch.sh          # body, hair, motion (about 330 MB, once)
git clone https://github.com/USC-ICT/ICT-FaceKit $TELO_LOOK/dl/ict && git -C $TELO_LOOK/dl/ict checkout da5f95a607 # heads (about 200 MB, once)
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
| `body.py` | One continuous body, its face at work, two grips for each runner, and at most four bones a point |
| `face.py` | A real head for each runner from light-stage scans, and the faces it makes: blink, breath and effort |
| `gait.py` | One stride of real running, closed into a loop, with both feet held to the ground. Fingers and wrists that give with each step |
| `kit.py` | Kit cut from the body, run through the stride as cloth, and kept as seven shapes |
| `shoe.py`, `hair.py`, `paint.py` | Shoes and socks, hair and tails, and every colour, normal and occlusion map |
| `checks.py` | Stops the build for a hole, a loose weight, a foot that slips over 2 cm, a joint that collapses, or a hand or face that does not move |
| `glb.py`, `pack.mjs` | Write the file, then pack it with meshopt and WebP and list it in `runners.json` |

Each file holds three levels of detail on one skeleton of 49 bones, or 54 with a tail: close, `middle` (about 7,000
triangles) and `distant` (about 1,800). Hair is stored as a scalp. The page grows its layers and, on faster devices, its single strands. The face keeps three shapes that the page mixes.

## Sources

| Part | Source | Licence |
| --- | --- | --- |
| Body, skin, eyes, teeth, brows, lashes, braid, ponytail | [MakeHuman system assets](https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/), shaped with [MPFB](https://extensions.blender.org/add-ons/mpfb/) | CC0 1.0. MPFB is GPL and only a tool |
| Shape of each head, blink and effort | [ICT-FaceKit](https://github.com/USC-ICT/ICT-FaceKit), University of Southern California, Institute for Creative Technologies. Each head is a chance mix of 100 measured differences, and nobody's portrait | MIT, © 2020 USC Institute for Creative Technologies |
| Running: takes 09_01, 09_03, 16_35, 35_22, 35_26 | Carnegie Mellon University motion capture, BVH by Bruce Hahne, [copy](https://github.com/una-dinosauria/cmu-mocap) | Free for research and commercial projects |
| Kit, shoes, socks, scalp hair, beards, bibs, scripts | This project | MIT |

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF
EIA-0196217.
