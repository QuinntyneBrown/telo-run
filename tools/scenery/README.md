# The place

These scripts build `frontend/projects/world/assets/place`: a stretch of the Five Lakes walk above Zermatt, from metre 8,060
to 9,180 of the lap, on 10 July at 08:00.

```sh
see docs/course/data.md                                      # the course data
node tools/scenery/fetch.mjs <fetched folder>                  # CC0 sky, gravel and stones named in sources.json
python -I tools/scenery/build_place.py <course data> <out>     # ground, photo, trees, barns, mountains and their light; 70 s
python -I tools/scenery/build_sky.py <sky.hdr> <out>/sky.webp  # the sky, turned so that its sun is in the middle
node tools/scenery/pack.mjs <fetched folder> <out>             # gravel and stones; needs npm ci in tools/blender
```

Python needs `numpy`, `scipy` and `pillow`. Keep the fetched folder outside the repository. The sources and licences are in
[LICENCE.md](../../frontend/projects/world/assets/place/LICENCE.md).

| File                       | Holds                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `place.json`               | Where everything is, the path, the sun, the lake, the barns, the sources                        |
| `ground.bin`, `land.bin`   | Heights every 1 m near the path and every 4 m around it, with the sun that clears the mountains |
| `plants.bin`, `trees.bin`  | How thick grass and alpenrose grow; each tree's place and height                                |
| `far.bin`, `horizon*.webp` | The mountains' shape, and their colour and light as seen from this stretch                      |
| `ground.webp`, `land.webp` | The air photo, without trees, tree shadows or sun near the path                                 |
