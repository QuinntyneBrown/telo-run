"""Fetch the terrain of the Five Lakes lap and project it into the course's own frame.

Run:  python -I tools/course/fetch-terrain.py <cache folder> <output folder>
Needs: numpy, rasterio, pyproj, requests. Uses the network only for files missing from the cache.

Frame: metres east (x), north (y) and up (z). x and y are Swiss LV95 (EPSG:2056) minus the lap's first point.
z is height above sea level in LN02, as swissALTI3D gives it.
Grids are float32, row 0 in the south. Cell [r, c] is centred on x0 + c * cell, y0 + r * cell.

Sources (see docs/course/data.md):
  swissALTI3D 0.5 m and 2 m, swissSURFACE3D raster 0.5 m, SWISSIMAGE 10 cm: (c) swisstopo, free use with source
  Copernicus DEM GLO-30: (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under
  COPERNICUS by the European Union and ESA; all rights reserved
"""
import datetime, json, math, pathlib, sys
import numpy as np
import rasterio
import requests
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.merge import merge
from rasterio.transform import from_origin
from rasterio.warp import reproject

CACHE, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
INPUTS = pathlib.Path(__file__).parent / "inputs"
AGENT = {"User-Agent": "course-research/1.0"}
STAC = "https://data.geo.admin.ch/api/stac/v0.9/collections/"
GLO30 = "https://copernicus-dem-30m.s3.amazonaws.com/"
TO_LV95 = Transformer.from_crs(4326, 2056, always_xy=True)
TO_WGS = Transformer.from_crs(2056, 4326, always_xy=True)
GAP = -9999.0


def download(url, folder):
    folder = CACHE / folder; folder.mkdir(parents=True, exist_ok=True)
    file = folder / url.split("/")[-1]
    if not file.exists():
        reply = requests.get(url, headers=AGENT, timeout=300)
        if reply.status_code == 404:
            return None
        reply.raise_for_status()
        part = file.with_suffix(".part"); part.write_bytes(reply.content); part.rename(file)
    return file


def swiss_tiles(collection, size, box):
    """Newest 1 km tiles that touch an LV95 box."""
    west, south = TO_WGS.transform(box[0], box[1]); east, north = TO_WGS.transform(box[2], box[3])
    url = f"{STAC}{collection}/items?bbox={west - .002},{south - .002},{east + .002},{north + .002}&limit=100"
    newest = {}
    listing = CACHE / f"{collection}-{size}-{'-'.join(str(round(v)) for v in box)}.json"
    if listing.exists():
        newest = json.loads(listing.read_text())
    else:
        while url:
            page = requests.get(url, headers=AGENT, timeout=60).json()
            for item in page["features"]:
                year, key = item["id"].split("_")[-2:]
                e, n = (int(v) * 1000 for v in key.split("-"))
                if e >= box[2] or e + 1000 <= box[0] or n >= box[3] or n + 1000 <= box[1]:
                    continue
                for name, asset in item["assets"].items():
                    if f"_{size}_2056" in name and name.endswith(".tif") and newest.get(key, ["0"])[0] < year:
                        newest[key] = [year, asset["href"]]
            url = next((l["href"] for l in page["links"] if l["rel"] == "next"), None)
        listing.write_text(json.dumps(newest))
    return [download(href, f"{collection}-{size}") for _, href in sorted(newest.values())], sorted({y for y, _ in newest.values()})


def grid(files, box, cell, how=Resampling.average, bands=1, dtype="float32"):
    array, _ = merge([str(f) for f in files], bounds=box, res=cell, resampling=how,
                     nodata=GAP if dtype == "float32" else 0, indexes=list(range(1, bands + 1)), dtype=dtype)
    return array[0][::-1] if bands == 1 else array


def copernicus(box, cell):
    """GLO-30 on an LV95 grid. Heights are EGM2008, within about half a metre of LN02 here."""
    corners = [TO_WGS.transform(x, y) for x in box[::2] for y in box[1::2]]
    files = []
    for lat in range(math.floor(min(c[1] for c in corners)), math.floor(max(c[1] for c in corners)) + 1):
        for lon in range(math.floor(min(c[0] for c in corners)), math.floor(max(c[0] for c in corners)) + 1):
            name = f"Copernicus_DSM_COG_10_N{lat:02d}_00_E{lon:03d}_00_DEM"
            files.append(download(f"{GLO30}{name}/{name}.tif", "glo30"))
    source, place = merge([str(f) for f in files if f])
    b = box; rows, cols = round((b[3] - b[1]) / cell), round((b[2] - b[0]) / cell)
    out = np.full((rows, cols), GAP, "float32")
    reproject(source[0], out, src_transform=place, src_crs=4326, dst_transform=from_origin(b[0], b[3], cell, cell),
              dst_crs=2056, resampling=Resampling.bilinear, dst_nodata=GAP)
    return out[::-1]


def read(array, x0, y0, cell, x, y):
    """Bilinear height; x0, y0 is the south-west corner of the grid."""
    c, r = (np.asarray(x) - x0) / cell - .5, (np.asarray(y) - y0) / cell - .5
    i, j = np.clip(c.astype(int), 0, array.shape[1] - 2), np.clip(r.astype(int), 0, array.shape[0] - 2)
    u, v = c - i, r - j
    return (array[j, i] * (1 - u) + array[j, i + 1] * u) * (1 - v) + (array[j + 1, i] * (1 - u) + array[j + 1, i + 1] * u) * v


def save(name, array, box, cell, **about):
    np.save(OUT / f"{name}.npy", np.ascontiguousarray(array, 'float32'))
    (OUT / f"{name}.json").write_text(json.dumps({
        "file": f"{name}.npy", "cell": cell, "x0": round(box[0] + cell / 2 - E0, 3), "y0": round(box[1] + cell / 2 - N0, 3),
        "rows": array.shape[0], "cols": array.shape[1], "dtype": str(array.dtype),
        "order": "row 0 is south; value [r][c] is at x0 + c*cell, y0 + r*cell", **about}, indent=1))
    print(name, array.shape, float(array.min()), float(array.max()), flush=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    route = json.loads((INPUTS / "route.json").read_text())
    e, n = (np.array(v) for v in TO_LV95.transform(*zip(*route["points"])))
    E0, N0 = float(e[0]), float(n[0])
    # Every box sits on whole metres of LV95, so that no Swiss tile is resampled off its own grid.
    down, up = (lambda v, m: math.floor(v / m) * m), (lambda v, m: math.ceil(v / m) * m)
    near = (down(e.min() - 400, 10), down(n.min() - 400, 10), up(e.max() + 400, 10), up(n.max() + 400, 10))
    swiss = "Federal Office of Topography swisstopo"
    files, years = swiss_tiles("ch.swisstopo.swissalti3d", "0.5", near)
    ground = grid(files, near, 1.0)
    if (ground == GAP).any():
        sys.exit("The near terrain has gaps")
    save("near", ground, near, 1.0, source=f"swissALTI3D 0.5 m, averaged to 1 m, {years}", licence=swiss)

    # Heights along the source line every 2 m, from the 0.5 m model. They are the saved input of the course file.
    fine = grid(files, near, 0.5, Resampling.nearest)
    d = np.r_[0, np.cumsum(np.hypot(np.diff(e), np.diff(n)))]
    at = np.arange(0, d[-1], 2.0)
    z = read(fine, near[0], near[1], 0.5, np.interp(at, d, e), np.interp(at, d, n))
    (INPUTS / "heights.json").write_text(json.dumps({
        "source": "https://www.swisstopo.admin.ch/en/height-model-swissalti3d", "product": "swissALTI3D 0.5 m", "years": years,
        "author": swiss, "licence": {"name": "swisstopo free geodata terms (OGD)", "url": "https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices"},
        "fetched": datetime.date.fromtimestamp(max(f.stat().st_mtime for f in files)).isoformat(),
        "originLv95": [round(E0, 3), round(N0, 3)], "stepMetres": 2, "heights": [round(float(v), 2) for v in z]}) + "\n")

    files, years = swiss_tiles("ch.swisstopo.swisssurface3d-raster", "0.5", near)
    half = grid(files, near, 0.5, Resampling.nearest)
    surface = half.reshape(ground.shape[0], 2, ground.shape[1], 2).max(axis=(1, 3))
    canopy = np.where(surface == GAP, 0, np.clip(surface - ground, 0, 60)).astype("float32")
    save("canopy", canopy, near, 1.0, source=f"swissSURFACE3D raster 0.5 m (highest in each metre) less swissALTI3D, {years}", licence=swiss,
         meaning="height of trees and buildings above the ground, in metres")

    files, years = swiss_tiles("ch.swisstopo.swissimage-dop10", "0.1", near)
    photo = grid(files, near, 0.25, bands=3, dtype="uint8")
    with rasterio.open(OUT / "ortho.jpg", "w", driver="JPEG", width=photo.shape[2], height=photo.shape[1], count=3, dtype="uint8", quality=88) as image:
        image.write(photo)
    (OUT / "ortho.json").write_text(json.dumps({"file": "ortho.jpg", "cell": 0.25, "xLeft": round(near[0] - E0, 3), "yTop": round(near[3] - N0, 3),
        "order": "row 0 is NORTH, as in any picture", "source": f"SWISSIMAGE 10 cm, averaged to 25 cm, {years}", "licence": swiss}, indent=1))

    cx, cy = down(E0, 30), down(N0, 30)
    far = (cx - 30000, cy - 30000, cx + 30000, cy + 30000)
    horizon = copernicus(far, 30.0)
    save("far", horizon, far, 30.0, source="Copernicus DEM GLO-30", licence="Copernicus DEM licence, free use and redistribution with notice")
    middle = (down(E0, 1000) - 12000, down(N0, 1000) - 8000, down(E0, 1000) + 9000, down(N0, 1000) + 8000)
    files, years = swiss_tiles("ch.swisstopo.swissalti3d", "2", middle)
    hills = grid(files, middle, 10.0)
    hole = hills == GAP
    rows, cols = np.nonzero(hole)
    hills[hole] = read(horizon, far[0], far[1], 30.0, middle[0] + cols * 10.0 + 5, middle[1] + rows * 10.0 + 5)
    save("mid", hills, middle, 10.0, source=f"swissALTI3D 2 m, averaged to 10 m, {years}; Italy from Copernicus GLO-30", licence=swiss + "; Copernicus DEM licence")
