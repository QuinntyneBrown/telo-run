# Round 2: assets

Assets for design round 2, "Full Tilt". The designs are indexed in [designs.md](../../designs.md) and scored on the
[scoreboard](../scoreboard.md).

| Folder | Contents | Source and licence |
| --- | --- | --- |
| [brand/](brand/) | Logo, wordmark and app icon as SVG. `logo-small.svg` is a separate drawing for 20 pixels and below. [directions.png](brand/directions.png) shows the eight directions that were drawn and tested, and [directions.json](brand/directions.json) holds the drawings of the seven others | Drawn for this project. MIT, like the repository |
| [art/](art/) | Short films of the coastal path without sound, and the two scripts that make them | Made for this project with Blender 5.3, as described below. MIT, like the repository |

The still pictures behind the screens are the ones of [round 1](../round-1/README.md). They show when motion is reduced, and until
a film starts.

**The place in the films is invented.** The real course has not been chosen yet
([U-03](../../specs/uncertain-requirements.md#u-03-which-place-the-course-is)). The films show how the race should move. They are
made in advance: they are not a sample of the app's real-time drawing.

## The films

[moving.py](art/moving.py) starts from each round 1 picture and lets everybody run on from it, with the same coast, light,
runners, motion capture and gaps. Each film starts on its picture, except `count` and `finish`, which are timed to the
countdown and the finish line.

Films end in `-tablet` (also used for TVs, laptops and phones held sideways) or `-tall` for upright screens. They play at 30
frames a second.

## Make one again

Prepare the assets and runners first, as [runner and cameras](../runner-and-cameras/README.md) describes. Then, from this folder:

```sh
TELO_LOOK=<assets folder> BLENDER_USER_RESOURCES=<MPFB folder> ENGINE=eevee SCALE=80 \
  blender -b --factory-startup -P art/moving.py -- chase:tablet,sky <frames folder> 12
art/film.sh <frames folder> art
```

`film.sh` needs FFmpeg. Set `SCALE=40` for a quick, small draft.
