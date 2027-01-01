# Course data: Five Lakes, Zermatt

Where the route and heights come from, and how to make them again. [choice.md](choice.md) explains why this
place was chosen.

| Fact | Value |
| --- | --- |
| Lap | 9,784 m, closed, run from Leisee up to Stellisee first |
| Climb | 521 m, and the same down |
| Lowest and highest | 2,130 m in the Findeln meadows and 2,538 m beside Stellisee |
| File | [`course.json`](../../frontend/projects/world/assets/course/course.json) |

## Sources

All were fetched on 2027-01-01.

| Data | Used for | Author and licence |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/) through the [Overpass API](https://overpass-api.de/) | Route, lakes, streams, ground cover, buildings, paths and peaks | OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [swissALTI3D](https://www.swisstopo.admin.ch/en/height-model-swissalti3d) 0.5 m and 2 m, survey year 2024 | Heights on the path, ground near the path, and the Matterhorn | Federal Office of Topography swisstopo, [free with its source named](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices) |
| [swissSURFACE3D raster](https://www.swisstopo.admin.ch/en/height-model-swisssurface3d-raster) 0.5 m, 2021 | Height of trees and buildings | As above |
| [SWISSIMAGE](https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10) 10 cm, 2023 | Air photo | As above |
| [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) | Horizon out to 30 km, and Italy | © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Free to use and redistribute with this notice |

The app shows "Map © OpenStreetMap contributors. Terrain © swisstopo." from the `attribution` field. If it also ships
terrain made from Copernicus data, its credits need the Copernicus notice above.

## Making it again

The course file needs only Node.js and the saved inputs in [`tools/course/inputs/`](../../tools/course/inputs/). It uses no
network, and the same inputs always give the same file.

```sh
node tools/course/build-course-data.mjs
npm run test:course
```

| Saved input | Contents |
| --- | --- |
| `route.json` | The path as longitude and latitude, the OpenStreetMap ways it uses with their surface, and the query |
| `heights.json` | The ground every 2 m along that line, read from the 0.5 m model |
| `place.json` | Name, country, attribution and the 14 stretches, set by hand from the map, the air photo and the tree heights |

To fetch new inputs and the terrain grids, use Python 3 with `numpy`, `rasterio`, `pyproj` and `requests`. The first
folder keeps the downloads, about 1 GB. The second receives the grids.

```sh
python -I tools/course/fetch-route.py <cache folder>
python -I tools/course/fetch-terrain.py <cache folder> <output folder>
node tools/course/build-course-data.mjs
python -I tools/course/make-scene-data.py <cache folder> <output folder>
python -I tools/course/summarise-views.py <output folder>
```

The grids are too large for the repository, so they stay out of it: 1 m ground and tree height within 400 m of the path,
10 m for 21 by 16 km, 30 m out to 30 km, and a 25 cm air photo. `make-scene-data.py` adds lakes, ground cover, the sun on
10 July, and the peaks in view every 50 m.

## Frame

`x` is metres east and `y` metres north of the start, in the Swiss grid LV95 (EPSG:2056). Grid north is about a
quarter of a degree from true north here. `z` is metres above sea level. The start is 46.0162° N, 7.7708° E.

The script uses swisstopo's approximate formulas for LV95. Measured against the full projection, no point is more than
2 cm out.

## Smoothing

- **Route:** not smoothed. Points lie on the OpenStreetMap line, 4 m apart.
- **Heights:** a weighted mean along the path, with a spread of 8 m, that runs on across the lap line. It removes steps and
  boulders. The path ends up within 1.8 m of the 1 m ground, and 0.2 m from it on average.
- **Climb:** a rise counts once it reaches 2 m, so small wobbles add nothing.

## Limits

- OpenStreetMap lines are usually a few metres from the real path.
- Trees are as surveyed from the air, and the air photo is from one summer. Neither shows July flowers.
- The path crosses streams on bridges that the ground model does not contain.
