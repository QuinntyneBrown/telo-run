"""Fetch the paths of the Five Lakes lap from OpenStreetMap and save the lap as an input.

Run:  python -I tools/course/fetch-route.py <cache folder>      (needs: requests)
Writes tools/course/inputs/route.json. The network is used only when the cache is empty.
Data: OpenStreetMap contributors, ODbL 1.0, through the Overpass API.
"""
import datetime, heapq, json, math, pathlib, sys
import requests

CACHE = pathlib.Path(sys.argv[1]); CACHE.mkdir(parents=True, exist_ok=True)
OUT = pathlib.Path(__file__).parent / "inputs" / "route.json"
API = "https://overpass-api.de/api/interpreter"
BOX = "45.990,7.755,46.030,7.825"
QUERY = f"[out:json][timeout:90];way[highway]({BOX});out geom;"
# The places the lap passes, in the order it is run (latitude, longitude).
VIA = [(46.0162, 7.7708), (46.0140, 7.7740), (46.0130, 7.7800), (46.0137, 7.7919), (46.01375, 7.7960),
       (46.0129, 7.7989), (46.0113, 7.7976), (46.0112, 7.7907), (46.0095, 7.7939), (46.0062, 7.7860),
       (46.0058, 7.7815), (46.0082, 7.7826), (46.0108, 7.7800), (46.0100, 7.7759), (46.0118, 7.7710),
       (46.0125, 7.7698), (46.0148, 7.7705), (46.0162, 7.7708)]
# Two steep hand-and-foot short cuts below the moraine. The lap keeps to the gravel track instead.
AVOID = {296199271, 296199272}
COST = {"service": 1.3, "unclassified": 1.6, "residential": 1.6, "steps": 1.5}
KEEP = ("highway", "name", "surface", "sac_scale", "tracktype")


def metres(a, b):
    la, lb = math.radians(a[0]), math.radians(b[0])
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin(math.radians(b[1] - a[1]) / 2) ** 2
    return 12742000 * math.asin(math.sqrt(h))


def shortest(graph, start, end, used):
    best, back, queue = {start: 0}, {}, [(0, start)]
    while queue:
        cost, node = heapq.heappop(queue)
        if node == end:
            break
        if cost > best[node]:
            continue
        for nxt, step, way in graph[node]:
            total = cost + step * (4 if way in used else 1)   # do not run the same path twice
            if total < best.get(nxt, math.inf):
                best[nxt], back[nxt] = total, (node, way)
                heapq.heappush(queue, (total, nxt))
    points, ways = [end], []
    while points[-1] != start:
        node, way = back[points[-1]]
        points.append(node); ways.append(way)
    return points[::-1], ways[::-1]


raw = CACHE / "osm-ways.json"
if not raw.exists():
    reply = requests.post(API, data={"data": QUERY}, headers={"User-Agent": "course-research/1.0"}, timeout=180)
    reply.raise_for_status()
    raw.write_text(reply.text)
data = json.loads(raw.read_text())
tags, graph = {}, {}
for way in data["elements"]:
    kind = way["tags"].get("highway")
    if way["id"] in AVOID or kind in ("via_ferrata", "proposed", "construction"):
        continue
    tags[way["id"]] = way["tags"]
    nodes = [(round(p["lat"], 7), round(p["lon"], 7)) for p in way["geometry"]]
    for a, b in zip(nodes, nodes[1:]):
        step = metres(a, b) * COST.get(kind, 1)
        graph.setdefault(a, []).append((b, step, way["id"])); graph.setdefault(b, []).append((a, step, way["id"]))

stops = [min(graph, key=lambda n: metres(n, v)) for v in VIA]
points, ways, used = [stops[0]], [], set()
for a, b in zip(stops, stops[1:]):
    leg, ids = shortest(graph, a, b, used)
    points += leg[1:]; ways += ids; used |= set(ids)
# A spur that goes out and straight back is not part of a lap.
i = 1
while i < len(points) - 1:
    if points[i - 1] == points[i + 1]:
        del points[i:i + 2]; del ways[i - 1:i + 1]; i = max(1, i - 1)
    else:
        i += 1
spans, at = [], 0
for index, way in enumerate(ways):
    if not spans or spans[-1]["way"] != way:
        spans.append({"way": way, "fromPoint": index, "tags": {k: tags[way][k] for k in KEEP if k in tags[way]}})
fetched = datetime.date.fromtimestamp(raw.stat().st_mtime).isoformat()
OUT.parent.mkdir(exist_ok=True)
OUT.write_text("{\n" + ",\n".join(f'"{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in {
    "source": "https://www.openstreetmap.org/", "through": API, "query": QUERY,
    "author": "OpenStreetMap contributors", "licence": {"name": "ODbL 1.0", "url": "https://opendatacommons.org/licenses/odbl/1-0/"},
    "osmTimestamp": data["osm3s"]["timestamp_osm_base"], "fetched": fetched, "crs": "EPSG:4326, [longitude, latitude]",
    "ways": spans, "points": [[p[1], p[0]] for p in points]}.items()) + "\n}\n")
print(len(points), "points,", round(sum(metres(a, b) for a, b in zip(points, points[1:]))), "m")
