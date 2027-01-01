# Round 0: assets

Assets for the first design of Telo Run. The designs are indexed in [designs.md](../../designs.md) and scored on the
[scoreboard](../scoreboard.md).

| Folder | Contents | Source and licence |
| --- | --- | --- |
| [frames/](frames/) | The main screens, logo, wordmark and design system as pictures | Taken from the Magic Patterns designs. MIT, like the repository |
| [states/](states/) | The six state pages as pictures: every state of every screen, and other sizes and night. Listed in [states.md](states.md) | Taken from the Magic Patterns designs. MIT, like the repository |
| [art/](art/) | 35 still pictures of a coastal path, used behind the designs, and the scripts that draw them | Made for this project with Blender 5.3, as described below. MIT, like the repository |
| [brand/](brand/) | Logo, wordmark and app icon as SVG | Drawn for this project. MIT, like the repository |

The pictures of screens use the [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (SIL Open Font License 1.1)
and [Lucide](https://github.com/lucide-icons/lucide) icons (ISC).

**The place in the pictures is invented.** The real course has not been chosen yet
([U-03](../../specs/uncertain-requirements.md#u-03-which-place-the-course-is)). The pictures show the light, the
runners and the space the interface needs. They are not a picture of the course, and not a sample of the app's
real-time drawing.

## The shots

Each picture of a run is drawn more than once, so that no screen has to cut a runner out of it:

| File | For |
| --- | --- |
| `race.jpg` | Tablets |
| `race-strip.jpg` | TVs, laptops and phones held sideways: a wide, low picture with the runner, the next rival and the horizon |
| `side-tall.jpg` | Phones held upright, for the director's shots. The other pictures crop well to that shape |

`side`, `front`, `duel`, `ground` and `sky` follow [the director](../../detailed-designs/course/move-the-camera/README.md#the-director),
and `final` is the shot for the last 400 m. Two differ from the director's table on purpose, so the runner who
is you always stays in view:

- **Duel** looks over your shoulder at the rival ahead, not over the rival's shoulder.
- **Finish** looks from behind with a long lens, so you, the rival and the arch are in one picture.

## The runners

[people.py](art/people.py) builds each runner as one continuous human body with a skeleton, posed at one moment of a
running stride. The top and shorts are cut from the body, lifted off the skin and given thickness.

The body, skin, hair, eyes and shoes are [MakeHuman system assets](https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/)
by the MakeHuman team (CC0), loaded with [MPFB](https://extensions.blender.org/add-ons/mpfb/). MPFB is GPL and is only a
tool: nothing from it is in this repository.

The runner to reach or beat is in [runner and cameras](../runner-and-cameras/README.md). It runs with motion capture.

## Draw one again

Install MPFB in a folder of its own, unpack the system assets into another, then build the runners once and draw a view:

```sh
export BLENDER_USER_RESOURCES=/path/to/blender-user   # holds MPFB, added with: blender --command extension install-file
blender -b -P docs/design-rounds/round-0/art/people.py -- /path/to/system-assets /tmp/people you:toeoff,mateo:flight-,amara:toeoff,ingrid:drive
TELO_PEOPLE=/tmp/people blender -b -P docs/design-rounds/round-0/art/coast-concept.py -- race,side@1800x900,side_tall@900x1000 /tmp 1800 1260 110
```

Name one view or several, each with its own size if it needs one. The last three numbers are the usual width, height and
samples. The views are:

- `race`, `race_tall`, `hero`, `start`, `finish`, `tape`, `ghost`, `eyes`, `wide` and `solo`
- the shots `side`, `front`, `duel`, `ground`, `sky` and `final`, each also with `_tall`
- with `_strip`, at 2400x667: `race`, `solo`, `ghost`, `start`, `tape`, `eyes`, `wide` and every shot

`start` needs all eight runners with the pose `stand`, and `ghost` needs `you:drive` and `amara:flight-`. The script
writes a PNG. The files here are JPEG copies, with a hyphen in place of the underscore.
