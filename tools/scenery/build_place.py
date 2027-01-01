"""Turns the course's real terrain, air photo and sun into the files of one stretch.

python -I build_place.py <course data folder> <output folder> [time, such as 08:00]
"""
import gzip
import json
import math
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
SOURCE, OUT = Path(sys.argv[1]), Path(sys.argv[2])
CLOCK = sys.argv[3] if len(sys.argv) > 3 else "08:00"
OUT.mkdir(parents=True, exist_ok=True)
began = time.time()

# The stretch: metres along the lap, and the window of fine ground around it (x east, y north).
FROM, TO = 8060.0, 9180.0
WEST, SOUTH, WIDE, DEEP = -140.0, -800.0, 1024, 512
CENTRE = np.array([440.0, -640.0])
EYE = 2146.0
COARSE = 4
PICTURE = (8192, 768)  # the view to the horizon: all the way round, and from LOW to HIGH degrees up
LOW, HIGH = -6.0, 18.0
GRID, CELL = 2049, 20.0  # the far land
SHRINK = 1 / (2 * 6371000.0) * 0.87  # how far land drops below the horizon, with the air's bending of light


def log(*words):
    print(f"[{time.time() - began:5.1f}s]", *words, flush=True)


def read(name):
    return json.loads((SOURCE / f"{name}.json").read_text())


class Land:
    """A height grid that can be asked anywhere."""

    def __init__(self, name):
        self.about = read(name)
        self.z = np.load(SOURCE / self.about["file"]).astype(np.float32)
        self.cell, self.x0, self.y0 = self.about["cell"], self.about["x0"], self.about["y0"]
        self.x1 = self.x0 + (self.z.shape[1] - 1) * self.cell
        self.y1 = self.y0 + (self.z.shape[0] - 1) * self.cell

    def at(self, x, y):
        return ndimage.map_coordinates(self.z, [(y - self.y0) / self.cell, (x - self.x0) / self.cell], order=1, mode="nearest")

    def has(self, x, y, margin=0.0):
        return (x > self.x0 + margin) & (x < self.x1 - margin) & (y > self.y0 + margin) & (y < self.y1 - margin)


near, mid, far, canopy = Land("near"), Land("mid"), Land("far"), Land("canopy")
for land in (near, mid, far):
    land.z[~np.isfinite(land.z)] = np.nanmin(land.z)


def height(x, y):
    """The best height there is, blended where one survey gives way to the next."""
    z = far.at(x, y)
    for land, soft in ((mid, 400.0), (near, 40.0)):
        edge = np.minimum.reduce([x - land.x0, land.x1 - x, y - land.y0, land.y1 - y]) / soft
        inside = edge > 0
        if inside.any():
            k = np.clip(edge, 0, 1)
            z = np.where(inside, z * (1 - k) + land.at(x, y) * k, z)
    return z


def noise(x, y, size, seed, octaves=4):
    """Smooth noise over the land, between 0 and 1."""
    rng = np.random.default_rng(seed)
    total, weight = np.zeros_like(x, np.float32), 0.0
    for o in range(octaves):
        grid = rng.random((512, 512), np.float32)
        s = size / 2**o
        total += ndimage.map_coordinates(grid, [(y / s) % 512, (x / s) % 512], order=1, mode="grid-wrap") * 0.6**o
        weight += 0.6**o
    return total / weight


def smooth(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


light = next(r for r in read("sun")["rows"] if r["time"] == CLOCK)
azimuth, elevation = math.radians(light["azimuth"]), math.radians(light["elevation"])
SUN = np.array([math.sin(azimuth) * math.cos(elevation), math.cos(azimuth) * math.cos(elevation), math.sin(elevation)])


def sunlit(x, y, z, steps=220):
    """How much of the sun clears the land, from 0 to 1, with the soft edge that the sun's own width gives."""
    flat = SUN[:2] / np.linalg.norm(SUN[:2])
    rise = math.tan(elevation)
    least = np.full(x.shape, 9.0, np.float32)
    for r in np.geomspace(6, 26000, steps):
        over = (z + rise * r + r * r * SHRINK) - height(x + flat[0] * r, y + flat[1] * r)
        least = np.minimum(least, over / r)
    return smooth(least, -0.006, 0.006)


# The path --------------------------------------------------------------------------------------------------------------------

route = read("route")
points = np.array([(p["d"], p["x"], p["y"], p["z"]) for p in route["points"]])
keep = (points[:, 0] > FROM - 60) & (points[:, 0] < TO + 60)
path = points[keep]
fine = np.arange(path[0, 0], path[-1, 0], 0.5)
line = np.stack([ndimage.gaussian_filter1d(np.interp(fine, path[:, 0], path[:, i]), s) for i, s in ((1, 5), (2, 5), (3, 10))], 1)

# The ground near the path --------------------------------------------------------------------------------------------------------

gx, gy = np.meshgrid(WEST + np.arange(WIDE), SOUTH + np.arange(DEEP))
ground = near.at(gx, gy)
cell = np.full(gx.shape, True)
marks = np.ones((DEEP, WIDE), bool)
at = np.stack([np.round(line[:, 1] - SOUTH), np.round(line[:, 0] - WEST)], 1).astype(int)
from scipy.spatial import cKDTree  # noqa: E402

tree = cKDTree(line[:, :2])
away, which = tree.query(np.stack([gx.ravel(), gy.ravel()], 1), distance_upper_bound=40)
away = np.where(np.isfinite(away), away, 40.0).reshape(gx.shape)
level = line[np.minimum(which, len(line) - 1), 2].reshape(gx.shape)
flat = 1 - smooth(away, 2.0, 7.5)
ground = ground * (1 - flat) + level * flat


def inside(rings, x0, y0, wide, deep, scale=1.0):
    picture = Image.new("L", (int(wide * scale), int(deep * scale)))
    draw = ImageDraw.Draw(picture)
    for ring in rings:
        draw.polygon([((x - x0) * scale, (y - y0) * scale) for x, y in ring], fill=255)
    return np.asarray(picture) > 127


lakes = [dict(name=l["name"], level=l["level"], outline=l["outer"]) for l in read("water")["lakes"] if l.get("name") == "Mosjesee"]
wet = np.zeros(gx.shape, bool)
for lake in lakes:
    wet |= inside([lake["outline"]], WEST, SOUTH, WIDE, DEEP)
deep = ndimage.distance_transform_edt(wet)
shore = ndimage.distance_transform_edt(~wet)
for lake in lakes:
    bank = lake["level"] + 0.25 + np.maximum(shore - 1.5, 0) * 0.35
    ground = np.where(wet, lake["level"] - np.minimum(deep * 0.28, 2.6), np.where(shore < 6, np.maximum(ground, np.minimum(bank, lake["level"] + 1.2)), ground))
lit = sunlit(gx, gy, ground + 0.8)
log("ground", ground.min(), ground.max(), "sunlit", lit.mean())


def pack(name, *layers):
    """Rows of whole numbers as differences, which press well."""
    body = b""
    for layer in layers:
        step = np.diff(layer.astype(np.int32), axis=1, prepend=0)
        step[1:, 0] = np.diff(layer[:, 0].astype(np.int32))
        small = (step & 0xFFFF).astype("<u2") if layer.dtype == np.uint16 else (step & 0xFF).astype(np.uint8)
        if layer.dtype == np.uint16:
            two = small.view(np.uint8).reshape(*small.shape, 2)
            body += two[..., 0].tobytes() + two[..., 1].tobytes()
        else:
            body += small.tobytes()
    (OUT / name).write_bytes(gzip.compress(body, 9, mtime=0))
    log(name, (OUT / name).stat().st_size // 1000, "kB")


base = float(math.floor(ground.min()) - 5)
eight = lambda v: np.round(np.clip(v, 0, 1) * 255).astype(np.uint8)
pack("ground.bin", np.round((ground - base) * 100).astype(np.uint16), eight(away / 16), eight(lit))

lx0, ly0 = np.meshgrid(near.x0 + np.arange(near.z.shape[1] // COARSE) * COARSE, near.y0 + np.arange(near.z.shape[0] // COARSE) * COARSE)
wide_land = ndimage.uniform_filter(near.z, COARSE)[::COARSE, ::COARSE][: lx0.shape[0], : lx0.shape[1]]
wide_lit = sunlit(lx0, ly0, wide_land + 3, 160)
wide_base = float(math.floor(wide_land.min()) - 5)
pack("land.bin", np.round((wide_land - wide_base) * 50).astype(np.uint16), eight(wide_lit))

# The air photo -----------------------------------------------------------------------------------------------------------------

about = read("ortho")
photo = Image.open(SOURCE / "ortho.jpg")


def crop(x0, y0, x1, y1, size):
    box = [(x0 - about["xLeft"]) / about["cell"], (about["yTop"] - y1) / about["cell"], (x1 - about["xLeft"]) / about["cell"], (about["yTop"] - y0) / about["cell"]]
    return np.asarray(photo.crop([int(round(b)) for b in box]).resize(size, Image.LANCZOS), np.float32)[::-1] / 255  # row 0 south


def even(picture, trees, reach):
    """Take trees and their painted shadows out of the photo: the scene has its own trees and its own sun."""
    bright = picture.mean(-1)
    drop = ndimage.binary_dilation(trees, iterations=reach) | (bright < 0.27)
    good = (~drop).astype(np.float32)
    filled, known = picture * good[..., None], good
    for sigma in (3, 8, 24, 70):
        spread = np.stack([ndimage.gaussian_filter(picture[..., i] * good, sigma) for i in range(3)], -1)
        share = ndimage.gaussian_filter(good, sigma)
        need = np.clip(1 - known, 0, 1)[..., None]
        patch = spread / np.maximum(share, 1e-3)[..., None]
        ok = (share > 0.05).astype(np.float32)[..., None]
        filled = filled + patch * need * ok
        known = np.clip(known + ok[..., 0] * need[..., 0], 0, 1)
    return np.clip(filled, 0, 1)


def save(name, picture, quality=80):
    Image.fromarray(np.round(np.clip(picture, 0, 1) * 255).astype(np.uint8)[::-1]).save(OUT / name, quality=quality, method=6)
    log(name, (OUT / name).stat().st_size // 1000, "kB")


tall = canopy.at(gx, gy)
close = crop(WEST, SOUTH, WEST + WIDE, SOUTH + DEEP, (2048, 1024))
bare = even(close, np.kron(tall > 1.2, np.ones((2, 2), bool)), 3)
save("ground.webp", bare, 82)
whole = crop(near.x0, near.y0, near.x0 + 3520, near.y0 + 1980, (2816, 1584))
save("land.webp", whole, 72)  # from far off the photo's own trees fill the gaps between ours

# What grows: grass where the photo is green or straw, pink alpenrose on the slopes beside the path, nothing on stone.
green = ndimage.gaussian_filter(bare[..., 1] - (bare[..., 0] + bare[..., 2]) / 2, 2)
grey = ndimage.gaussian_filter(bare.max(-1) - bare.min(-1), 3)
grass = np.clip(smooth(green, 0.0, 0.05) + smooth(grey, 0.07, 0.12), 0, 1)[::2, ::2]
grass = grass * smooth(shore, 1, 3) * (1 - wet)
patch = noise(gx, gy, 34, 11, 3)
rose = smooth(patch, 0.50, 0.60) * smooth(noise(gx, gy, 9, 12, 2), 0.30, 0.55) * grass
pack("plants.bin", eight(grass), eight(rose))

# Trees from the surface model: each top is a tree with its real place and height -----------------------------------------------------

trees_ = ndimage.gaussian_filter(canopy.z, 0.7)
top = (ndimage.maximum_filter(trees_, 5) == trees_) & (trees_ > 2.6)
ty, tx = np.nonzero(top)
houses = [t for t in read("landcover")["things"] if t.get("kind") == "building"]
blocked = np.zeros(canopy.z.shape, bool)
rings = [h["outline"] for h in houses if len(h.get("outline") or []) > 3]
if rings:
    blocked = ndimage.binary_dilation(inside(rings, canopy.x0, canopy.y0, canopy.z.shape[1], canopy.z.shape[0]), iterations=3)
ok = ~blocked[ty, tx]
tx, ty = tx[ok], ty[ok]
trees = np.stack([canopy.x0 + tx, canopy.y0 + ty, canopy.z[ty, tx]], 1)
gap, _ = tree.query(trees[:, :2])
trees = trees[(gap > 3.2) & (np.hypot(*(trees[:, :2] - CENTRE).T) < 1900)]
trees = trees[np.argsort(np.hypot(*(trees[:, :2] - CENTRE).T))]
packed = np.stack([np.round((trees[:, 0] - near.x0) * 16), np.round((trees[:, 1] - near.y0) * 16), np.round(np.minimum(trees[:, 2], 32) * 1000)], 1).astype("<u2")
(OUT / "trees.bin").write_bytes(gzip.compress(packed.T.tobytes(), 9, mtime=0))
log("trees", len(trees), "houses", len(rings))

# The view to the horizon -----------------------------------------------------------------------------------------------------------

columns, rows = PICTURE
turn = (np.arange(columns) + 0.5) / columns * 2 * math.pi
rises = np.tan(np.radians(LOW + (np.arange(rows) + 0.5) / rows * (HIGH - LOW)))
radii = np.geomspace(300, 27000, 2600)


def sweep(eye, turn):
    """The slope up to the highest land seen so far, for every direction and distance."""
    best = np.full(len(turn), -9.0, np.float32)
    seen = np.empty((len(radii), len(turn)), np.float32)
    for i, r in enumerate(radii):
        z = height(eye[0] + np.sin(turn) * r, eye[1] + np.cos(turn) * r) - r * r * SHRINK
        best = np.maximum(best, (z - eye[2]) / r)
        seen[i] = best
    return seen


seen = sweep((*CENTRE, EYE), turn)
step = np.stack([np.searchsorted(seen[:, c], rises) for c in range(columns)], 1)  # rows by columns
land = step < len(radii)
step = np.minimum(step, len(radii) - 1)
r = radii[step]
px, py = CENTRE[0] + np.sin(turn) * r, CENTRE[1] + np.cos(turn) * r
pz = height(px, py)
log("panorama swept")


def slopes(x, y, d):
    return (height(x + d, y) - height(x - d, y)) / (2 * d), (height(x, y + d) - height(x, y - d)) / (2 * d)


d = np.clip(r * 0.0016, 5, 22)
sx, sy = slopes(px, py, d)
steep = np.hypot(sx, sy)
rough = (noise(px, py + pz, 60, 3, 5) - 0.5)
rough2 = (noise(px + pz * 1.3, py, 24, 4, 4) - 0.5)
rocky = smooth(steep, 0.55, 1.0)
normal = np.stack([-sx - rough * rocky * 2.0 - rough2 * rocky, -sy + rough2 * rocky * 2.0, np.ones_like(sx)], -1)
normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
mix = lambda a, b, t: a * (1 - t[..., None]) + np.asarray(b, np.float32) * t[..., None]
patchy = noise(px, py, 260, 5, 5)
colour = np.ones((*px.shape, 3), np.float32) * np.array([0.33, 0.35, 0.19])
colour = mix(colour, [0.42, 0.38, 0.25], smooth(pz + (patchy - 0.5) * 500, 2350, 2750))
stone = mix(np.ones_like(colour) * np.array([0.40, 0.375, 0.35]), [0.29, 0.27, 0.26], smooth(noise(pz * 2.2, px * 0.25 + py * 0.25, 40, 6, 4), 0.42, 0.62))
bare_rock = np.clip(rocky + smooth(pz + (patchy - 0.5) * 420, 2700, 2980), 0, 1)
colour = colour * (1 - bare_rock[..., None]) + stone * bare_rock[..., None]
woods = smooth(noise(px, py, 90, 7, 4) + (2230 - pz) / 700, 0.42, 0.60) * (1 - smooth(steep, 1.0, 1.5)) * smooth(2330 - pz, 0, 90)
colour = mix(colour, [0.105, 0.145, 0.085], woods)
hold = steep + (noise(px, py, 110, 8, 5) - 0.5) * 1.5 - smooth(pz, 3000, 4200) * 0.55
snow = smooth(pz + (patchy - 0.5) * 600, 2880, 3230) * (1 - smooth(hold, 0.62, 0.86))
colour = mix(colour, [0.90, 0.92, 0.95], snow)
mine = near.has(px, py, 30)
orth = np.asarray(Image.open(OUT / "land.webp").convert("RGB"), np.float32)[::-1] / 255
ou, ov = (px - near.x0) / 1.25, (py - near.y0) / 1.25
own = np.stack([ndimage.map_coordinates(orth[..., i], [ov, ou], order=1, mode="nearest") for i in range(3)], -1)
colour = np.where(mine[..., None], own**2.2 * 1.0, colour**1.0)
colour = np.where(mine[..., None], colour, colour * (0.86 + 0.28 * noise(px, py + pz, 18, 9, 3)[..., None]))
half_lit = sunlit(px[::2, ::2], py[::2, ::2], pz[::2, ::2] + 4, 150)
sun = np.clip((normal * SUN).sum(-1), 0, 1) * ndimage.zoom(half_lit, 2, order=1)
sky = 0.5 + 0.5 * normal[..., 2]
hollow = np.clip(1 + (height(px, py) - sum(height(px + a * 90, py + b * 90) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) / 4) / 60, 0.55, 1.15)
colour = np.where(land[..., None], colour, 0)
root = lambda v: np.sqrt(np.clip(v, 0, 1))
save("horizon.webp", root(colour), 80)
save("horizon-light.webp", np.stack([root(sun), np.clip(sky * hollow / 1.2, 0, 1), land.astype(np.float32)], -1), 78)

# The far land as triangles: small where it is near or its edge shows, and only what can be seen from the stretch --------------------------

half = (GRID - 1) // 2 * CELL
fx, fy = np.meshgrid(CENTRE[0] - half + np.arange(GRID) * CELL, CENTRE[1] - half + np.arange(GRID) * CELL)
fz = height(fx, fy)
distance = np.hypot(fx - CENTRE[0], fy - CENTRE[1])
fz = fz - distance**2 * SHRINK
visible = np.zeros(fx.shape, bool)
around = np.arange(0, 2 * math.pi, 1 / 1500)
for eye in ((*CENTRE, EYE + 14), (-60.0, -430.0, 2150.0), (880.0, -600.0, 2165.0)):
    s = sweep(eye, around)
    fresh = np.vstack([np.ones((1, len(around)), bool), s[1:] > s[:-1]])
    i, j = np.nonzero(fresh)
    col = np.round((eye[0] + np.sin(around[j]) * radii[i] - fx[0, 0]) / CELL).astype(int)
    row = np.round((eye[1] + np.cos(around[j]) * radii[i] - fy[0, 0]) / CELL).astype(int)
    good = (col >= 0) & (col < GRID) & (row >= 0) & (row < GRID)
    visible[row[good], col[good]] = True
visible = ndimage.binary_dilation(visible, iterations=4)
mine = near.has(fx, fy, 60)
log("far land", visible.mean(), "seen")


def halves(size):
    """Every triangle of a right-angled split of a square, biggest first: corners a, b and the middle of their edge."""
    full = size - 1
    now = np.array([[0, 0, full, full, full, 0], [full, full, 0, 0, 0, full]])
    while True:
        yield now
        ax, ay, bx, by, cx, cy = now.T
        mx, my = (ax + bx) // 2, (ay + by) // 2
        if np.abs(ax - bx).max() + np.abs(ay - by).max() <= 2 and (np.abs(ax - cx) + np.abs(ay - cy)).max() <= 1:
            return
        now = np.concatenate([np.stack([cx, cy, ax, ay, mx, my], 1), np.stack([bx, by, cx, cy, mx, my], 1)])


levels = list(halves(GRID))
miss = np.zeros((GRID, GRID), np.float32)
allow = np.maximum(distance, 400) * 0.00065
for now in reversed(levels[:-1]):
    ax, ay, bx, by, cx, cy = now.T
    mx, my = (ax + bx) // 2, (ay + by) // 2
    own = np.abs((fz[ay, ax] + fz[by, bx]) / 2 - fz[my, mx]) / allow[my, mx] * np.where(visible[my, mx], 1, 0.02)
    lx, ly, rx, ry = (ax + cx) // 2, (ay + cy) // 2, (bx + cx) // 2, (by + cy) // 2
    if np.abs(ax - cx).max() + np.abs(ay - cy).max() > 1:
        own = np.maximum(own, np.maximum(miss[ly, lx], miss[ry, rx]))
    np.maximum.at(miss, (my, mx), own)
leaves = []
now = levels[0]
while len(now):
    ax, ay, bx, by, cx, cy = now.T
    mx, my = (ax + bx) // 2, (ay + by) // 2
    can = np.abs(ax - cx) + np.abs(ay - cy) > 1
    split = can & (miss[my, mx] > 1)
    leaves.append(now[~split])
    ax, ay, bx, by, cx, cy, mx, my = (v[split] for v in (ax, ay, bx, by, cx, cy, mx, my))
    now = np.concatenate([np.stack([cx, cy, ax, ay, mx, my], 1), np.stack([bx, by, cx, cy, mx, my], 1)])
leaves = np.concatenate(leaves)
corners = leaves[:, [0, 2, 4]] + leaves[:, [1, 3, 5]] * GRID
shown = visible.ravel()[corners].any(1) & ~mine.ravel()[corners].all(1)
corners = corners[shown]
a, b, c = (np.stack([fx.ravel()[corners[:, i]], fy.ravel()[corners[:, i]]], 1) for i in range(3))
flip = (b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0] < 0
corners[flip] = corners[flip][:, [0, 2, 1]]
middle = (a + b + c) / 3 - CENTRE
sector = np.floor((np.arctan2(middle[:, 0], middle[:, 1]) % (2 * math.pi)) / (2 * math.pi) * 12).astype(int)
order = np.argsort(sector, kind="stable")
corners = corners[order]
used, index = np.unique(corners, return_inverse=True)
col, row = used % GRID, used // GRID
far_base = float(math.floor(fz.ravel()[used].min()))
body = np.stack([col, row, np.round((fz.ravel()[used] - far_base) * 12)], 0).astype("<u2").tobytes() + index.reshape(-1).astype("<u4").tobytes()
(OUT / "far.bin").write_bytes(gzip.compress(body, 9, mtime=0))
counts = [int((sector == s).sum()) for s in range(12)]
log("far.bin", len(used), "points", len(corners), "triangles", (OUT / "far.bin").stat().st_size // 1000, "kB", counts)

barns = []
for ring in rings:
    ring = np.array(ring[:-1] if ring[0] == ring[-1] else ring)
    spot = ring.mean(0)
    if np.hypot(*(spot - CENTRE)) > 1500 or len(ring) < 4:
        continue
    sides = np.roll(ring, -1, 0) - ring
    long = sides[np.argmax(np.hypot(*sides.T))]
    along = long / np.hypot(*long)
    across = np.array([-along[1], along[0]])
    u, v = ring @ along, ring @ across
    size = float(np.ptp(u)), float(np.ptp(v))
    if max(size) > 40:
        continue
    spot = along * (u.max() + u.min()) / 2 + across * (v.max() + v.min()) / 2
    tall_ = float(np.clip(canopy.at(np.array([spot[0]]), np.array([spot[1]]))[0], 3, 9))
    barns.append([round(float(v), 2) for v in (*spot, near.at(np.array([spot[0]]), np.array([spot[1]]))[0], *size, tall_, math.atan2(along[1], along[0]))])
(OUT / "place.json").write_text(json.dumps(dict(
    version=1, course=route.get("place", "Five Lakes"), time=CLOCK, sun=dict(azimuth=light["azimuth"], elevation=light["elevation"]),
    from_=FROM, to=TO, centre=[*CENTRE, EYE],
    ground=dict(west=WEST, south=SOUTH, wide=WIDE, deep=DEEP, base=base, step=0.01),
    land=dict(west=near.x0, south=near.y0, cell=COARSE, wide=lx0.shape[1], deep=lx0.shape[0], base=wide_base, step=0.02, photo=[3520, 1980]),
    horizon=dict(low=LOW, high=HIGH),
    far=dict(west=float(fx[0, 0]), south=float(fy[0, 0]), cell=CELL, base=far_base, step=1 / 12, points=len(used), sectors=counts),
    trees=len(trees), lakes=lakes, houses=barns,
    path=[[round(float(v), 2) for v in (fine[i], *line[i])] for i in range(0, len(fine), 4)],
    attribution="© swisstopo; © OpenStreetMap contributors; Copernicus DEM: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA",
), separators=(",", ":"), ensure_ascii=False).replace('"from_"', '"from"') + "\n")
log("done", len(barns), "houses")
