# Round 1: assets

Assets for design round 1, "Straight In". The designs are indexed in [designs.md](../../designs.md) and scored on the
[scoreboard](../scoreboard.md).

| Folder | Contents | Source and licence |
| --- | --- | --- |
| [brand/](brand/) | Logo, wordmark and app icon as SVG. `logo-small.svg` is a separate drawing for 20 pixels and below | Drawn for this project. MIT, like the repository |
| [frames/](frames/) | Pictures of the finished screens, taken from the built design | Drawn for this project, like the rest |
| [art/](art/) | 81 still pictures of a coastal path, used behind the screens: 26 scenes in three shapes, three of them in a fourth, low shape, and the script that draws them | Made for this project with Blender 5.3, as described below. MIT, like the repository |

**The place in the pictures is invented.** The real course has not been chosen yet
([U-03](../../specs/uncertain-requirements.md#u-03-which-place-the-course-is)). The pictures show the light, the
runners and the space the interface needs. They are not a sample of the app's real-time drawing.

## The pictures

[straight-in.py](art/straight-in.py) reuses the coast, the runners and the motion capture of
[runner and cameras](../runner-and-cameras/README.md), which the owner approved, and changes four things:

- **Pink is only you** and the finish. The flowers beside the path are white.
- **Every gap is taken from the race's numbers.** Mateo is 4.2 seconds ahead, so Mateo is drawn 12 metres ahead. In the final
  stretch the arch stands 80 metres away, as the distance left says.
- **Your last run is white with an ink outline,** like its dot on the line, so it stands out from the pale path. The script draws
  the ghost a second time, alone, to find its shape, and paints the outline around it.
- **You stand right of the middle,** so messages and panels open on the left without covering a runner.
  On Home you are on the left, because nothing opens there.
- **Each race has its own field from every camera.** `*-ghost` scenes show your last run in white, and `*-solo` scenes show
  you alone.
- **Duel is a close shot on purpose.** It looks over your shoulder and ends at your waist in every shape. In every other shot that shows
  you, your shoes are in the picture.

Each scene is drawn in three shapes: `<name>.jpg` for tablets, `<name>-wide.jpg` for TVs, laptops and phones held
sideways, and `<name>-tall.jpg` for upright screens. `final`, `finish` and `solo` also have `<name>-strip.jpg`, for places where the
course is low and wide.

## Draw one again

Prepare the assets and runners first, as [runner and cameras](../runner-and-cameras/README.md) describes. Then, from this
folder, draw all scenes or only some:

```sh
TELO_LOOK=<assets folder> BLENDER_USER_RESOURCES=<MPFB folder> \
  blender -b --factory-startup -P art/straight-in.py -- race:tablet,home <output folder> 64
```

The last number is the samples per pixel. Set `SCALE=40` for a quick, small draft.
