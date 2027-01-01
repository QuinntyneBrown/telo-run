# Round 0: assets

Assets for the first design of Telo Run. The designs are indexed in [designs.md](../../designs.md).

| Folder | Contents | Source and licence |
| --- | --- | --- |
| [art/](art/) | Nine still pictures of a coastal path, used behind the designs | Made for this project with Blender 5.3 by [coast-concept.py](art/coast-concept.py). MIT, like the repository |
| [brand/](brand/) | Logo, wordmark and app icon as SVG | Drawn for this project. MIT, like the repository |

**The place in the pictures is invented.** The real course has not been chosen yet
([U-03](../../specs/uncertain-requirements.md#u-03-which-place-the-course-is)). The pictures show the light, the
runners and the space the interface needs. They are not a picture of the course, and not a sample of the app's
real-time drawing.

To draw one again, from the repository root:

```sh
blender -b -P docs/design-rounds/round-0/art/coast-concept.py -- race /tmp 1800 1260 110
```

The views are `race`, `race_tall`, `hero`, `start`, `finish`, `ghost`, `eyes`, `wide` and `solo`. The script writes a PNG.
The files here are JPEG copies.
