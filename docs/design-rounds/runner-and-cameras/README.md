# The runner and the cameras

The look every runner and every shot has to reach or beat. Made with Blender 5.3 for the owner's rule that the
runners are realistic and the race is fast and fun to watch. The place is the invented coast of
[round 0](../round-0/README.md), not the course.

**The owner approved these runners on 2026-12-31.** Build the app's runners from this study, and do not replace them
with another look. Improve them from here.

## In motion

![Side, Chase, Front and Ground in motion](runners.gif)

[Full quality film](runners.mp4): 5 seconds, drawn with Blender's real-time renderer, EEVEE.

## Shots

| Shot | When | Picture |
| --- | --- | --- |
| Chase | Home shot | ![Chase](stills/chase.jpg) |
| Side | Steady running, overtakes | ![Side](stills/side.jpg) |
| Front | Rivals behind | ![Front](stills/front.jpg) |
| Duel | A rival close ahead | ![Duel](stills/duel.jpg) |
| Ground | Surges and sprints | ![Ground](stills/ground.jpg) |
| Sky | Climbs and long views | ![Sky](stills/sky.jpg) |

Finish is designed but has no picture yet: in the first try a rival hid the runner.
[Move the camera](../../detailed-designs/course/move-the-camera/README.md#the-director) has the numbers.

## How the runner is made

1. One continuous human body from MPFB, shaped for each runner by sex, build, height and ancestry.
2. A skeleton with real running on it: one stride is cut from a motion capture take, closed into a loop and played at
   the speed of the path.
3. The top and shorts are cut from the body, eased off the skin and given thickness, so they bend with it. Hair, shoes
   and eyes are modelled parts that follow the same skeleton.

Six runners are in the pictures: different bodies, skin, hair, kit and takes.

## What still has to be better

- Faces stare and do not breathe. Hair is smooth, like a cap, on two of the runners.
- Cloth bends with the body but does not swing or fold with the stride.
- Shoes have no laces or mesh. Shadows on the path are softer than the brief asks for.
- This is an offline render. The app needs a lighter mesh, baked maps and its own materials. Nothing here has been
  measured in Three.js.

## Sources

| Part | Source | Licence |
| --- | --- | --- |
| Body, skin, hair, shoes, eyes | [MakeHuman system assets](https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/) through [MPFB](https://extensions.blender.org/add-ons/mpfb/) | CC0. MPFB itself is GPL and is only a tool |
| Running | Carnegie Mellon University motion capture (mocap.cs.cmu.edu), BVH by Bruce Hahne, [copy](https://github.com/una-dinosauria/cmu-mocap) | Free for research and commercial projects, with the credit below |
| Scripts, kit, bibs, pictures | This project | MIT |

The source asks for its motion capture database to be credited. Before a file with this motion is published in the app,
read its READMEFIRST.txt again and add the credit it asks for.

## Draw it again

```sh
export TELO_LOOK=/path/to/an/empty/folder
sh docs/design-rounds/runner-and-cameras/build/fetch.sh
BLENDER_USER_RESOURCES=$TELO_LOOK/blender-user blender -b --factory-startup \
  -P docs/design-rounds/runner-and-cameras/build/film.py -- chase@44,track@44,hero@44,duel@44,shoes@44,drone@44 /tmp 1600 900 90
```

`track`, `hero`, `shoes` and `drone` are Side, Front, Ground and Sky. `film:track+chase:30:69` draws moving
frames. `ENGINE=eevee` uses the real-time renderer. Do not run two renders at once: the GPU can run out of memory.
