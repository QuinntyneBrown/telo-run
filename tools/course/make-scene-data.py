"""Turn the saved map extract and the terrain grids into the scene's inputs, in the course's own frame.

Run:  python -I tools/course/make-scene-data.py <cache folder> <terrain folder>
Needs: numpy, pyproj, requests, and the grids that fetch-terrain.py writes to the terrain folder.
Writes route.json, water.json, landcover.json, sun.json and views.json next to the grids.
Map data: OpenStreetMap contributors, ODbL 1.0. Frame: see fetch-terrain.py.
"""
import json, math, pathlib, sys
from datetime import datetime, timedelta, timezone
import numpy as np
import requests
from pyproj import Transformer

CACHE, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
HERE = pathlib.Path(__file__).parent
COURSE = json.loads((HERE / "../../frontend/projects/world/assets/course/course.json").read_text())
ORIGIN = json.loads((HERE / "inputs/route.json").read_text())["points"][0]
TO_LV95 = Transformer.from_crs(4326, 2056, always_xy=True)
E0, N0 = TO_LV95.transform(*ORIGIN)
LAP, P = COURSE["lapMetres"], COURSE["points"]
D, X, Y, Z = (np.array([p[k] for p in P]) for k in "dxyz")
DATE, ZONE = "2027-07-10", timezone(timedelta(hours=2), "CEST")
EYE = 1.7
LAND = "45.985,7.735,46.035,7.830"
QUERIES = {
    "osm-land": f'''[out:json][timeout:150];(nwr[natural~"^(water|wood|scrub|heath|grassland|bare_rock|scree|shingle|glacier|wetland|cliff|sand|spring|tree)$"]({LAND});nwr[landuse~"^(forest|meadow|grass|farmland)$"]({LAND});way[waterway]({LAND});way[building]({LAND});way[highway]({LAND});way[aerialway]({LAND});way[railway]({LAND});nwr[tourism]({LAND});nwr[place]({LAND});nwr[historic]({LAND});nwr[amenity=place_of_worship]({LAND}););out geom;''',
    "osm-peaks": "[out:json][timeout:150];node[natural=peak][name][ele](45.80,7.40,46.28,8.15);out;",
    "osm-glaciers": "[out:json][timeout:150];nwr[natural=glacier][name](45.88,7.58,46.10,7.95);out geom;",
}


def osm(name):
    file = CACHE / f"{name}.json"
    if not file.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        reply = requests.post("https://overpass-api.de/api/interpreter", data={"data": QUERIES[name]},
                              headers={"User-Agent": "course-research/1.0"}, timeout=200)
        reply.raise_for_status(); file.write_text(reply.text)
    return json.loads(file.read_text())["elements"]


def local(points):
    e, n = TO_LV95.transform([p["lon"] for p in points], [p["lat"] for p in points])
    return [[round(a - E0, 1), round(b - N0, 1)] for a, b in zip(e, n)]


class Terrain:
    """Heights from the finest grid that covers a place."""
    def __init__(self):
        self.grids = []
        for name in ("near", "mid", "far"):
            about = json.loads((OUT / f"{name}.json").read_text())
            self.grids.append((np.load(OUT / f"{name}.npy", mmap_mode="r"), about))

    def __call__(self, x, y):
        x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
        out, todo = np.full(x.shape, np.nan), np.ones(x.shape, bool)
        for array, a in self.grids:
            c, r = (x - a["x0"]) / a["cell"], (y - a["y0"]) / a["cell"]
            ok = todo & (c >= 0) & (r >= 0) & (c < a["cols"] - 1) & (r < a["rows"] - 1)
            i, j = c[ok].astype(int), r[ok].astype(int); u, v = c[ok] - i, r[ok] - j
            out[ok] = (array[j, i] * (1 - u) + array[j, i + 1] * u) * (1 - v) + (array[j + 1, i] * (1 - u) + array[j + 1, i + 1] * u) * v
            todo &= ~ok
        return out


REACH = np.concatenate([np.arange(5, 400, 5), np.arange(400, 4000, 20), np.arange(4000, 30000, 60)]).astype(float)
DROP = REACH ** 2 * 0.87 / 12742000    # the earth's curve, less refraction


def rise(height, ground, distance):
    return np.degrees(np.arctan2(height - ground, distance))


def along(metres):
    d = np.asarray(metres) % LAP
    return np.interp(d, D, X), np.interp(d, D, Y), np.interp(d, D, Z)


def nearest(x, y):
    """Metres from the path, and where on the lap."""
    gap = np.hypot(X - x, Y - y); k = int(gap.argmin())
    return float(gap[k]), float(D[k])


def write(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":"))); print(name, (OUT / name).stat().st_size)


def rings(element):
    if element["type"] == "way":
        return [{"outer": local(element["geometry"]), "holes": []}]
    outer = join([m["geometry"] for m in element["members"] if m["type"] == "way" and m["role"] != "inner" and "geometry" in m])
    inner = join([m["geometry"] for m in element["members"] if m["type"] == "way" and m["role"] == "inner" and "geometry" in m])
    shapes = [{"outer": local(r), "holes": []} for r in outer]
    for hole in map(local, inner):
        for shape in shapes:
            if inside(hole[0], shape["outer"]):
                shape["holes"].append(hole); break
    return shapes


def join(parts):
    """Join way pieces end to end into closed rings."""
    left, done = [[(p["lat"], p["lon"]) for p in part if p] for part in parts], []
    while left:
        ring = left.pop()
        grew = True
        while ring[0] != ring[-1] and grew:
            grew = False
            for i, other in enumerate(left):
                if other[0] == ring[-1]: ring += other[1:]
                elif other[-1] == ring[-1]: ring += other[-2::-1]
                else: continue
                left.pop(i); grew = True; break
        done.append([{"lat": a, "lon": b} for a, b in ring])
    return done


def inside(p, ring):
    hit = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > p[1]) != (y2 > p[1]) and p[0] < (x2 - x1) * (p[1] - y1) / (y2 - y1) + x1: hit = not hit
    return hit


def area(ring):
    a = np.array(ring); return abs(float(np.dot(a[:, 0], np.roll(a[:, 1], 1)) - np.dot(a[:, 1], np.roll(a[:, 0], 1)))) / 2


def water_and_land(ground):
    lakes, streams, land, things, paths, lines = [], [], [], [], [], []
    for e in osm("osm-land"):
        t = e.get("tags", {}); kind = t.get("natural")
        place = e if "lat" in e else None
        if kind == "water" or "waterway" in t:
            if "waterway" in t:
                if e["type"] == "way" and t["waterway"] in ("stream", "river", "waterfall"):
                    streams.append({"name": t.get("name"), "kind": t["waterway"], "line": local(e["geometry"])})
                continue
            for shape in rings(e):
                o = np.array(shape["outer"]); gap, d = min((nearest(*p) for p in shape["outer"]), default=(1e9, 0))
                level = float(np.median(ground(o[:, 0], o[:, 1])))
                lakes.append({"name": t.get("name"), **shape, "level": round(level, 2), "areaM2": round(area(shape["outer"])), "fromPathM": round(gap), "atD": round(d)})
            continue
        cover = {"wood": "forest", "forest": "forest", "scrub": "scrub", "heath": "scrub", "scree": "scree", "shingle": "scree", "sand": "scree",
                 "bare_rock": "rock", "cliff": "cliff", "glacier": "glacier", "wetland": "wetland", "grassland": "meadow", "meadow": "meadow",
                 "grass": "meadow", "farmland": "meadow"}.get(kind or t.get("landuse"))
        if cover and e["type"] != "node":
            if cover == "cliff" and e["type"] == "way":
                land.append({"kind": cover, "line": local(e["geometry"])})
            else:
                land += [{"kind": cover, "tags": {k: t[k] for k in ("leaf_type", "leaf_cycle", "name") if k in t}, **s} for s in rings(e)]
        elif "building" in t and e["type"] == "way":
            ring = local(e["geometry"]); gap, d = nearest(*ring[0])
            if gap < 900: things.append({"kind": "building", "name": t.get("name"), "use": t["building"], "outline": ring, "fromPathM": round(gap), "atD": round(d)})
        elif "highway" in t and e["type"] == "way":
            paths.append({k: t[k] for k in ("highway", "surface", "sac_scale", "name") if k in t} | {"id": e["id"], "line": local(e["geometry"])})
        elif ("aerialway" in t or "railway" in t) and e["type"] == "way" and len(e["geometry"]) > 1:
            lines.append({"kind": t.get("aerialway") or t.get("railway"), "name": t.get("name"), "line": local(e["geometry"])})
        elif t.get("name") and ("tourism" in t or "place" in t or "historic" in t or "amenity" in t):
            p = place or {k: (e["bounds"]["min" + k] + e["bounds"]["max" + k]) / 2 for k in ("lat", "lon")}
            (at,), _ = (local([p]), 0); gap, d = nearest(*at)
            if gap < 900: things.append({"kind": t.get("tourism") or t.get("place") or t.get("historic") or t.get("amenity"), "name": t["name"], "at": at, "fromPathM": round(gap), "atD": round(d)})
    peaks = []
    for e in osm("osm-peaks"):
        try: height = float(e["tags"]["ele"].replace(",", ".").split()[0])
        except ValueError: continue
        (at,) = local([e]); peaks.append({"name": e["tags"]["name"].split(" - ")[0].split("/")[0].strip(), "ele": height, "at": at})
    write("water.json", {"source": "OpenStreetMap contributors, ODbL 1.0", "lakes": sorted(lakes, key=lambda l: l["fromPathM"]), "streams": streams})
    write("landcover.json", {"source": "OpenStreetMap contributors, ODbL 1.0", "areas": land, "things": things, "paths": paths, "lines": lines, "peaks": peaks})
    return lakes, peaks


def sun_at(moment, lat, lon):
    """Azimuth and elevation in degrees, by the NOAA solar equations, with refraction."""
    day = (moment.astimezone(timezone.utc) - datetime(2000, 1, 1, 12, tzinfo=timezone.utc)).total_seconds() / 86400
    t = day / 36525; rad, deg = math.radians, math.degrees
    mean = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360; anomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t)
    centre = math.sin(rad(anomaly)) * (1.914602 - t * 0.004817) + math.sin(rad(2 * anomaly)) * 0.019993 + math.sin(rad(3 * anomaly)) * 0.000289
    node = rad(125.04 - 1934.136 * t); seen = rad(mean + centre - 0.00569 - 0.00478 * math.sin(node))
    tilt = rad(23.439291 - t * 0.0130042 + 0.00256 * math.cos(node))
    turn = (280.46061837 + 360.98564736629 * day + lon) % 360
    right, decl = math.atan2(math.cos(tilt) * math.sin(seen), math.cos(seen)), math.asin(math.sin(tilt) * math.sin(seen))
    hour, la = rad(turn) - right, rad(lat)
    high = deg(math.asin(math.sin(la) * math.sin(decl) + math.cos(la) * math.cos(decl) * math.cos(hour)))
    way = deg(math.atan2(-math.sin(hour), math.tan(decl) * math.cos(la) - math.sin(la) * math.cos(hour))) % 360
    if high > -1: high += 1.02 / math.tan(rad(high + 10.3 / (high + 5.11))) / 60
    return way, high


def sunlight(ground):
    lon, lat = ORIGIN; spots = np.arange(0, LAP, 20.0); x, y, z = along(spots); rows = []
    for minute in range(0, 301, 10):
        moment = datetime.fromisoformat(f"{DATE}T05:00:00").replace(tzinfo=ZONE) + timedelta(minutes=minute)
        way, high = sun_at(moment, lat, lon); lit = []
        if high > 0:
            a = math.radians(way); px = x[:, None] + REACH * math.sin(a); py = y[:, None] + REACH * math.cos(a)
            edge = np.nanmax(rise(ground(px, py) - DROP, (z + EYE)[:, None], REACH), axis=1)
            on = high > edge; start = None
            for k, flag in enumerate([*on, False]):
                if flag and start is None: start = spots[k]
                if not flag and start is not None: lit.append([round(float(start)), round(float(min(spots[k - 1] + 20, LAP)))]); start = None
        rows.append({"time": moment.strftime("%H:%M"), "azimuth": round(way, 2), "elevation": round(high, 2), "sunlit": lit,
                     "share": round(sum(b - a for a, b in lit) / LAP, 2)})
    write("sun.json", {"date": DATE, "zone": "CEST (UTC+2)", "azimuth": "degrees clockwise from true north",
                       "note": "Sunlit means that the terrain does not hide the sun 1.7 m above the path. Trees are not counted.", "rows": rows})


def views(ground, lakes, peaks):
    """Which named peaks and lakes can be seen every 50 m, and how high they stand."""
    spots = np.arange(0, LAP, 50.0); x, y, z = along(spots); seen = {}
    share = np.arange(0.01, 0.985, 0.0025)
    for p in peaks:
        px, py = p["at"]; gap = np.hypot(px - x, py - y)
        if gap.min() > 32000 or p["ele"] < 2500: continue
        # the map's point may miss the summit cell, so take the highest ground within 60 m
        q = np.arange(-60, 61, 20); tx, ty = np.meshgrid(px + q, py + q); heights = ground(tx, ty)
        if np.isnan(heights).all(): continue
        k = np.unravel_index(np.nanargmax(heights), heights.shape); px, py, top = tx[k], ty[k], float(heights[k])
        gap = np.hypot(px - x, py - y); far = gap[:, None] * share
        line = ground(x[:, None] + (px - x)[:, None] * share, y[:, None] + (py - y)[:, None] * share)
        high = rise(top - gap ** 2 * 0.87 / 12742000, z + EYE, gap)
        block = np.nanmax(rise(line - far ** 2 * 0.87 / 12742000, (z + EYE)[:, None], far), axis=1)
        ok = high > block - 0.05
        if ok.any(): seen[p["name"]] = {"ele": p["ele"], "km": round(float(gap.min()) / 1000, 1), "bearing": np.degrees(np.arctan2(px - x, py - y)) % 360, "high": high, "ok": ok}
    water = {}
    for lake in lakes:
        if not lake["name"] or lake["fromPathM"] > 1500: continue
        o = np.array(lake["outer"]); cx, cy = o[:, 0].mean(), o[:, 1].mean(); gap = np.hypot(cx - x, cy - y); far = gap[:, None] * share
        line = ground(x[:, None] + (cx - x)[:, None] * share, y[:, None] + (cy - y)[:, None] * share)
        water[lake["name"]] = (lake["level"] >= np.nanmax((line - (z + EYE)[:, None]) / far * gap[:, None] + (z + EYE)[:, None], axis=1) - 0.5) & (gap < 1500)
    rows = []
    for i, d in enumerate(spots):
        x2, y2, _ = along(d + 20); x1, y1, _ = along(d - 20); heading = float(np.degrees(np.arctan2(x2 - x1, y2 - y1)) % 360)
        rows.append({"d": round(float(d)), "heading": round(heading),
                     "peaks": sorted(({"name": n, "bearing": round(float(v["bearing"][i])), "high": round(float(v["high"][i]), 1)} for n, v in seen.items() if v["ok"][i]), key=lambda v: -v["high"]),
                     "lakes": [n for n, ok in water.items() if ok[i]]})
    write("views.json", {"note": "Line of sight over bare ground, 1.7 m above the path. Trees are not counted.",
                         "peaks": {n: {"ele": v["ele"], "km": v["km"], "share": round(float(v["ok"].mean()), 2)} for n, v in seen.items()}, "rows": rows})


if __name__ == "__main__":
    write("route.json", {"place": COURSE["name"], "origin": {"lon": ORIGIN[0], "lat": ORIGIN[1], "lv95": [round(E0, 3), round(N0, 3)]},
                         "projection": "EPSG:2056 (Swiss LV95) less the origin; x east, y north, z metres above sea level (LN02)",
                         "lapMetres": LAP, "climbMetres": COURSE["climbMetres"], "points": P})
    terrain = Terrain()
    found = water_and_land(terrain)
    sunlight(terrain)
    views(terrain, *found)
