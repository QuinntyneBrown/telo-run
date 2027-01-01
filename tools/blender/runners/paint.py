"""Pictures for a runner: skin, kit, shoes and hair as colour, normal and occlusion-roughness maps, painted from where each dot lies."""
import math

import bpy
import numpy as np


def load(path, size=None):
    """A picture as rows of linear-free sRGB values from 0 to 1, first row at the bottom, like a UV."""
    image = bpy.data.images.load(path, check_existing=True)
    image.colorspace_settings.name = "Non-Color"
    if size and image.size[0] != size:
        image = image.copy()
        image.scale(size, int(size * image.size[1] / image.size[0]))
    w, h = image.size
    out = np.empty(w * h * 4, np.float32)
    image.pixels.foreach_get(out)
    return out.reshape(h, w, 4)


def save(path, picture):
    h, w = picture.shape[:2]
    rgba = np.ones((h, w, 4), np.float32)
    rgba[..., : picture.shape[2]] = np.clip(picture, 0, 1)
    image = bpy.data.images.new("out", w, h, alpha=True)
    image.colorspace_settings.name = "Non-Color"
    image.alpha_mode = "CHANNEL_PACKED"
    image.pixels.foreach_set(rgba.ravel())
    image.filepath_raw, image.file_format = path, "PNG"
    image.save()
    bpy.data.images.remove(image)


class Map:
    """What lies under each dot of a picture: values carried from the corners of the faces that cover it."""

    def __init__(self, part, size, values, faces=None):
        self.size = size
        width = values.shape[1]
        self.values = np.zeros((size, size, width), np.float32)
        self.hit = np.zeros((size, size), bool)
        tris = range(len(part.tris)) if faces is None else faces
        uv = part.uvs * size - 0.5
        for t in tris:
            a, b, c = uv[t]
            x0, x1 = max(int(math.floor(min(a[0], b[0], c[0]) - 0.6)), 0), min(int(math.ceil(max(a[0], b[0], c[0]) + 0.6)), size - 1)
            y0, y1 = max(int(math.floor(min(a[1], b[1], c[1]) - 0.6)), 0), min(int(math.ceil(max(a[1], b[1], c[1]) + 0.6)), size - 1)
            if x1 < x0 or y1 < y0:
                continue
            area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(area) < 1e-9:
                continue
            x, y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
            wb = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area
            wc = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area
            wa = 1 - wb - wc
            slack = 0.6 / max(math.sqrt(abs(area)), 1)
            inside = (wa >= -slack) & (wb >= -slack) & (wc >= -slack)
            if not inside.any():
                continue
            corners = values[part.tris[t]]
            block = wa[..., None] * corners[0] + wb[..., None] * corners[1] + wc[..., None] * corners[2]
            self.values[y0:y1 + 1, x0:x1 + 1][inside] = block[inside]
            self.hit[y0:y1 + 1, x0:x1 + 1] |= inside

    def spread(self, rounds=10):
        """Carry values past the edges of the pieces, so that no seam shows from far away."""
        values, hit = self.values, self.hit.copy()
        for _ in range(rounds):
            total, count = np.zeros_like(values), np.zeros(hit.shape, np.float32)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                near = np.roll(hit, (dy, dx), (0, 1))
                total += np.roll(values, (dy, dx), (0, 1)) * near[..., None]
                count += near
            fill = ~hit & (count > 0)
            values[fill] = total[fill] / count[fill][:, None]
            hit |= fill
        return self


def blur(a, rounds):
    for _ in range(rounds):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    return a


def normal_from(height, strength):
    """A normal map from a height picture."""
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    n = np.stack([-dx, -dy, np.ones_like(height)], -1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True) * 0.5 + 0.5


def noise(size, cells, seed):
    """Smooth noise from 0 to 1 that repeats at the edges."""
    rng = np.random.default_rng(seed)
    grid = rng.random((cells, cells))
    at = np.arange(size) / size * cells
    i = at.astype(int)
    f = at - i
    f = f * f * (3 - 2 * f)
    g = lambda y, x: grid[np.ix_((i + y) % cells, (i + x) % cells)]
    top = g(0, 0) * (1 - f)[None] + g(0, 1) * f[None]
    low = g(1, 0) * (1 - f)[None] + g(1, 1) * f[None]
    return top * (1 - f)[:, None] + low * f[:, None]


def cloudy(size, cells, seed, octaves=4):
    return sum(noise(size, cells * 2 ** o, seed + o) / 2 ** o for o in range(octaves)) / sum(1 / 2 ** o for o in range(octaves))


def hexed(colour):
    """'#rrggbb' as three values from 0 to 1."""
    return np.array([int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)


def skin(look, part, shade, roots, lips, size=2048):
    """Skin: MakeHuman's photograph-based colour, toned for this runner, with pores and creases as a normal map, and sweat."""
    base = load(look["skin_path"], size)[..., :3].copy()
    tone = np.array(look.get("tone", (1, 1, 1)), np.float32)
    grey = base.mean(-1, keepdims=True)
    base = grey + (base - grey) * look.get("rich", 1.08)
    base = np.clip(base * tone, 0, 1) ** look.get("gamma", 1.0)
    blotch = cloudy(size, 9, look["seed"])[..., None] - 0.5
    base = base * (1 + blotch * np.array([0.05, 0.09, 0.09]))
    # Lips are redder than the skin round them. In the photographs of dark skin they are grey, and look cold under the sky.
    lipped = Map(part, size // 2, lips[:, None]).spread(3).values[..., 0].repeat(2, 0).repeat(2, 1)[..., None] * 0.75
    base = base * (1 - lipped) + base.mean(-1, keepdims=True) * np.array([1.46, 0.74, 0.62]) * 0.95 * lipped
    # Roots darken the scalp, or a parting shines through like a bald spot.
    rooted = Map(part, size // 2, roots[:, None]).spread(6).values[..., 0].repeat(2, 0).repeat(2, 1)[..., None]
    base = base * (1 - 0.9 * rooted) + hexed(look["hair"]["colour"]) * 0.7 * 0.9 * rooted
    fine = grey[..., 0]
    height = (fine - blur(fine, 9)) * 2.2 + (noise(size, 512, 3) - 0.5) * 0.035 + (noise(size, 300, 5) - 0.5) * 0.03
    normal = normal_from(height, 2.6)
    half = size // 4
    m = Map(part, half, shade[:, None]).spread(12)
    occlusion = m.values[..., 0]
    sweat = cloudy(half, 24, look["seed"] + 20)
    roughness = np.clip(0.50 - 0.16 * np.clip(sweat - 0.42, 0, 1) * 2.2 + 0.05 * noise(half, 128, 8), 0.28, 0.75)
    # Blue says where hair grows: the scalp between strands must not shine.
    dull = rooted[::4, ::4, 0] if rooted.shape[0] == 4 * half else rooted[:: rooted.shape[0] // half, :: rooted.shape[0] // half, 0]
    orm = np.stack([occlusion, np.maximum(roughness, dull * 0.9), dull], -1)
    return base, normal[::2, ::2], orm


# Kit ----------------------------------------------------------------------------------------------------------------------


def _band(x, a, b, soft=0.0012):
    return np.clip((x - a) / soft + 0.5, 0, 1) * np.clip((b - x) / soft + 0.5, 0, 1)


def _design(kind, x, y, z, h, main, trim, second):
    """Colour of a top by place: x across, y depth, z up, h from 0 at the hem to 1 at the shoulder."""
    ax = np.abs(x)
    mix = lambda base, colour, amount: base * (1 - amount[..., None]) + colour * amount[..., None]
    out = np.ones(x.shape + (3,), np.float32) * main
    if kind == "chevron":
        k = h + ax * 1.05
        out = mix(out, trim, _band(k, 0.665, 0.785, 0.003))
    elif kind == "hoops":
        for at in (0.30, 0.44, 0.58, 0.72):
            out = mix(out, trim if at != 0.58 else second, _band(h, at, at + 0.07, 0.003))
    elif kind == "sash":
        k = h * 0.55 - x * 1.4
        out = mix(out, trim, _band(k, 0.20, 0.34, 0.003))
        out = mix(out, second, _band(k, 0.355, 0.375, 0.003))
    elif kind == "fade":
        out = mix(out, trim, np.clip((h - 0.35) * 1.9, 0, 1) ** 1.3)
        out = mix(out, second, _band(h, 0.335, 0.35, 0.003))
    elif kind == "halves":
        out = mix(out, trim, np.clip((x + 0.002) / 0.003, 0, 1))
        out = mix(out, second, _band(x, -0.006, 0.006, 0.002))
    elif kind == "yoke":
        k = h - 0.04 * np.cos(x * 20)
        out = mix(out, trim, np.clip((k - 0.72) / 0.004, 0, 1))
        out = mix(out, second, _band(k, 0.69, 0.708, 0.003))
    elif kind == "stripes":
        wave = np.abs(np.mod(x / 0.030, 1) - 0.5)
        out = mix(out, trim, np.clip((0.13 - wave) / 0.03, 0, 1) * np.clip((0.74 - h) / 0.01, 0, 1))
    elif kind == "peaks":
        ridge = 0.34 + 0.13 * np.abs(np.mod(x / 0.16 + 0.5, 1) - 0.5) * 2 + 0.05 * np.abs(np.mod(x / 0.067 + 0.2, 1) - 0.5) * 2
        out = mix(out, second, np.clip((ridge + 0.09 - h) / 0.004, 0, 1))
        out = mix(out, trim, np.clip((ridge - h) / 0.004, 0, 1))
    return out


def _creases(name, x, y, z, marks, seed):
    """Soft folds as a run pulls them: slanting from the armpits and hips, and hanging towards the hem."""
    turn = np.arctan2(x, -(y - 0.01))
    wave = lambda k, sharp: (1 - np.abs(np.sin(k))) ** sharp
    drift = 0.9 * np.sin(z * 23 + seed) + 0.7 * np.sin(x * 31 + z * 11 + seed * 2.1) + 0.5 * np.sin(y * 37 - z * 17 + seed)
    some = lambda a: np.clip(0.5 + 0.9 * np.sin(x * 19 + a) * np.sin(z * 15 + a * 1.7) * np.sin(y * 21 + a * 0.6) + 0.3 * np.sin(z * 29 + a), 0, 1)
    if name == "top":
        h = (z - marks["waist"]) / (marks["shoulder"][2] - marks["waist"])
        hang = wave(turn * 5.5 + drift * 0.8, 2.2) * np.clip(0.55 - h, 0, 0.6) * 1.5
        pull = wave(z * 58 + np.abs(x) * 74 + drift, 2.6) * np.exp(-((h - 0.45) / 0.28) ** 2) * some(seed) * np.clip(np.abs(x) / 0.09, 0.25, 1)
        return hang + pull - 0.25
    down = np.clip((marks["waist"] - z) / 0.2, 0, 1)
    side = np.abs(x) - marks["hip"][0]
    hang = wave(np.arctan2(side, -(y - 0.01)) * 4.5 + drift * 0.7, 2.2) * down
    pull = wave(z * 66 - side * 60 + drift, 2.6) * (1 - down) * some(seed + 1)
    return hang * 0.9 + pull * 0.9 - 0.25


def kit(look, garments, marks, shades, bib, size=1024):
    """Top and bottoms in one picture: the design, seams, stitches, weave openings, sweat and the race bib."""
    colour = np.ones((size, size, 3), np.float32) * 0.5
    height = np.zeros((size, size), np.float32)
    orm = np.stack([np.ones((size, size)), np.full((size, size), 0.72), np.zeros((size, size))], -1).astype(np.float32)
    for g, shade in zip(garments, shades):
        source = g.source
        rest = g.rest[source]
        edge = g.edge[source] * np.where(g.lining, -1, 1)
        facing = g.normal[source][:, 1]
        front = np.flatnonzero(~g.lining[g.part.tris].any(1))
        m = Map(g.part, size, np.concatenate([rest, edge[:, None], shade[:, None], facing[:, None]], 1), front).spread(8)
        x, y, z, rim, occ, face = np.moveaxis(m.values, -1, 0)
        hit = m.hit | (np.abs(m.values).sum(-1) > 0)
        spec = look[g.name]
        main, trim = hexed(spec["main"]), hexed(spec["trim"])
        second = hexed(spec.get("second", spec["trim"]))
        if g.name == "top":
            h = (z - g.low) / (marks["shoulder"][2] - g.low)
            paint = _design(spec["design"], x, y, z, h, main, trim, second)
            damp = np.exp(-((x / 0.055) ** 2 + ((h - 0.62) / 0.24) ** 2)) * 0.7 + np.exp(-(((np.abs(x) - 0.145) / 0.03) ** 2 + ((h - 0.66) / 0.12) ** 2)) * 0.5
            damp *= np.clip(cloudy(size, 14, look["seed"] + 4) * 2.4 - 0.7, 0, 1) * look.get("sweat", 0.5)
            seam = np.exp(-((np.abs(x) - 0.092 - 0.10 * (1 - h).clip(0, 1)) / 0.0011) ** 2) * (face < 0.35) * (h < 0.75) * (h > 0.02) * (spec["cut"] != "crop")
        else:
            side = np.abs(x) - 0.100
            panel = (side > 0.066 - 0.03 * np.clip((marks["waist"] - z) / 0.25, 0, 1)) if spec.get("panel", True) else np.zeros_like(x, bool)
            # A seam between two colours is a clean line, not a row of dots.
            line = 0.066 - 0.03 * np.clip((marks["waist"] - z) / 0.25, 0, 1)
            beyond = np.clip((side - line) / 0.0016 + 0.5, 0, 1)[..., None] * panel.any()
            paint = main * (1 - beyond) + trim * beyond
            band = z > marks["waist"] - 0.036
            paint[band] = hexed(spec.get("band", spec["main"]))
            damp = np.zeros_like(x)
            seam = np.exp(-((z - (marks["waist"] - 0.037)) / 0.0012) ** 2)
            ribs = band * (0.5 + 0.5 * np.sin(z * 2 * math.pi / 0.0048))
            height += np.where(hit, ribs * 0.5, 0)
        stitch = np.exp(-((np.abs(rim) - 0.017) / 0.0009) ** 2) * (0.5 + 0.5 * np.sin((x + y * 0.8 + z) * 2 * math.pi / 0.0042))
        fold = np.clip((0.0172 - np.abs(rim)) / 0.0012, 0, 1)
        paint = paint * (1 - 0.22 * stitch[..., None]) * (1 - 0.16 * seam[..., None])
        paint = paint * (1 - 0.30 * damp[..., None])
        piping = np.clip((0.0055 - np.abs(rim)) / 0.001, 0, 1)[..., None] * (1.0 if spec.get("piping", True) else 0.0)
        paint = paint * (1 - piping) + paint * 0.7 * piping  # a bound edge, in the cloth's own colour
        rough = 0.74 - 0.20 * damp
        lift = fold * 0.9 - seam * 1.1 - stitch * 0.5
        crease = _creases(g.name, x, y, z, marks, look["seed"]) * np.clip((np.abs(rim) - 0.012) / 0.03, 0, 1) * (1 if g.tight is False else 0.3)
        lift = lift + crease * 7.0
        paint = paint * (1 + 0.10 * np.clip(crease, -1, 1))[..., None]
        if g.name == "top" and bib is not None:
            wide, tall = 0.196, 0.150
            middle = g.low + (marks["shoulder"][2] - g.low) * spec.get("bib_at", 0.46)
            u, v = x / wide + 0.5, (z - middle) / tall + 0.5
            on = (u > 0) & (u < 1) & (v > 0) & (v < 1) & (y < marks["neck"][1] + 0.0) & (face < 0.1)
            bh, bw = bib.shape[:2]
            ink = bib[np.clip((v * bh).astype(int), 0, bh - 1), np.clip((u * bw).astype(int), 0, bw - 1)]
            paint[on] = ink[on][:, :3]
            rough = np.where(on, 0.55, rough)
            lift = np.where(on, 1.6 + 0.35 * (cloudy(size, 22, look["seed"] + 7) - 0.5), lift)
            for cu in (0.045, 0.955):
                for cv in (0.06, 0.94):
                    pin = np.exp(-(((u - cu) * wide / 0.0042) ** 2 + ((v - cv) * tall / 0.0012) ** 2) ** 2) * on
                    paint = paint * (1 - pin[..., None]) + np.array([0.62, 0.64, 0.67]) * pin[..., None]
                    lift += pin * 1.2
        colour[hit] = paint[hit]
        orm[hit, 0] = np.clip(occ[hit], 0, 1)
        orm[hit, 1] = rough[hit]
        height[hit] += lift[hit]
    return colour, normal_from(blur(height, 1), 0.9), orm


def shoe(look, part, shade, layout, size=1024):
    """Both shoes share one picture: knitted upper, overlays, midsole with a stripe, lugs, laces and a ribbed sock."""
    spec = look["shoes"]
    y, x = np.mgrid[0:size, 0:size] / size
    colour = np.ones((size, size, 3), np.float32) * 0.5
    height = np.zeros((size, size), np.float32)
    rough = np.full((size, size), 0.7, np.float32)

    def chart(name):
        u0, v0, u1, v1 = layout[name]
        u, v = (x - u0) / (u1 - u0), (y - v0) / (v1 - v0)
        pad = 0.008
        return u, v, (x > u0 - pad) & (x < u1 + pad) & (y > v0 - pad) & (y < v1 + pad)

    upper, accent, sole, lace = (hexed(spec[k]) for k in ("upper", "accent", "sole", "lace"))
    u, v, on = chart("upper")  # u from heel to toe, v over the foot
    low = 0.5 - np.abs(v - 0.5)  # 0 at the sole, 0.5 on top
    knit = (np.sin(u * 2 * math.pi * 86) * np.sin(v * 2 * math.pi * 62)).clip(-0.2, 1)
    open_ = ((u > 0.58) & (low > 0.10)).astype(np.float32)
    paint = np.ones((size, size, 3), np.float32) * upper * (1 - 0.34 * open_ * knit.clip(0, 1))[..., None]
    lift = knit * (0.35 + 0.5 * open_)
    shapes = np.zeros((size, size), np.float32)
    for i in range(3):
        at = 0.40 + i * 0.085 - low * 0.55
        shapes = np.maximum(shapes, _band(u, at, at + 0.040, 0.004) * np.clip((0.33 - low) / 0.01, 0, 1))
    heel = np.clip((0.135 + low * 0.10 - u) / 0.004, 0, 1)
    toe = np.clip((u - 0.925 - low * 0.03) / 0.004, 0, 1)
    mud = np.clip((0.045 - low) / 0.004, 0, 1)
    eyelet = _band(low, 0.300, 0.355, 0.006) * _band(u, 0.42, 0.685, 0.006)
    for area, paint_ in ((shapes, accent), (heel, accent), (np.maximum(toe, mud), upper * 0.72), (eyelet, accent * 0.8)):
        paint = paint * (1 - area[..., None]) + paint_ * area[..., None]
        lift = np.maximum(lift * (1 - area), area * 1.6)
    for i, at in enumerate(np.linspace(0.45, 0.66, 6)):
        hole = np.exp(-(((u - at) / 0.006) ** 2 + ((low - 0.325) / 0.011) ** 2) ** 2)
        paint *= (1 - 0.85 * hole)[..., None]
        lift -= 1.5 * hole
    colour[on], height[on], rough[on] = paint[on], lift[on], 0.78 - 0.25 * np.maximum(shapes, heel)[on]
    u, v, on = chart("side")  # v from the ground up
    paint = np.ones((size, size, 3), np.float32) * sole
    rubber = np.clip((0.15 - v) / 0.01, 0, 1)
    line = _band(v, 0.52, 0.60, 0.02) * (1 - rubber)
    paint = paint * (1 - line[..., None]) + accent * line[..., None]
    paint = paint * (1 - rubber[..., None]) + np.array([0.07, 0.07, 0.08]) * rubber[..., None]
    grime = np.clip(cloudy(size, 40, 31) * 1.7 - 0.55, 0, 1) * np.clip((0.75 - v) / 0.7, 0, 1) * spec.get("worn", 0.5)
    paint = paint * (1 - 0.42 * grime[..., None]) + np.array([0.45, 0.41, 0.36]) * 0.42 * grime[..., None]
    groove = np.sin(u * 2 * math.pi * 38 + np.sin(v * 7)) * _band(v, 0.2, 0.48, 0.04) * 0.5 - _band(v, 0.60, 0.64, 0.02) * 1.0
    colour[on], height[on], rough[on] = paint[on], groove[on], 0.62
    u, v, on = chart("tread")
    lug = ((np.mod(u * 15 + np.abs(v - 0.5) * 3, 1) > 0.30) & (np.mod(v * 5, 1) > 0.16)).astype(np.float32)
    lug = blur(lug, 1)
    paint = (np.array([0.10, 0.10, 0.11]) + lug[..., None] * 0.07)
    flash = ((u > 0.40) & (u < 0.60)).astype(np.float32)[..., None]
    paint = paint * (1 - flash) + accent * 0.85 * flash
    dust = np.clip(cloudy(size, 22, 17) * 1.5 - 0.35, 0, 1)[..., None] * lug[..., None] * spec.get("worn", 0.5)
    paint = paint * (1 - 0.6 * dust) + np.array([0.56, 0.53, 0.49]) * 0.6 * dust
    colour[on], height[on], rough[on] = paint[on], lug[on] * 2.2, 0.88
    u, v, on = chart("sock")
    sock = hexed(spec["sock"])
    paint = np.ones((size, size, 3), np.float32) * sock
    for at, c in ((0.80, spec.get("sock_band")), (0.87, spec.get("sock_band"))):
        if c:
            a = _band(v, at, at + 0.035, 0.004)[..., None]
            paint = paint * (1 - a) + hexed(c) * a
    rib = np.sin(u * 2 * math.pi * 60)
    colour[on], height[on], rough[on] = (paint * (0.95 + 0.05 * rib[..., None]))[on], (rib * 0.8)[on], 0.9
    u, v, on = chart("lace")
    weave = np.sin((u * 7 + v * 46) * 2 * math.pi) * 0.5
    colour[on], height[on], rough[on] = (lace * (0.93 + 0.07 * weave[..., None]))[on], weave[on], 0.85
    u, v, on = chart("tongue")
    colour[on], height[on] = (np.ones((size, size, 3)) * accent * 0.9)[on], (np.sin(v * 50) * 0.3)[on]
    u, v, on = chart("lining")
    colour[on], height[on] = (np.ones((size, size, 3)) * np.maximum(upper * 0.45, 0.06))[on], 0
    m = Map(part, size // 2, shade[:, None]).spread(8)
    occlusion = np.where(m.values[..., 0] > 0, m.values[..., 0], 1)
    orm = np.stack([occlusion, rough[::2, ::2], np.zeros_like(occlusion)], -1)
    return colour, normal_from(height, 0.55), orm
