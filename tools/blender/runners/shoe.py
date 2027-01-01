"""Running shoes modelled round each runner's own foot: a rockered midsole, a worn outsole, a knitted upper with overlays, a
padded collar, a tongue, laces with a bow, and a ribbed sock."""
import math

import numpy as np

from body import Part, vertex_normals
from kit import Garment, add_hems, cut, edge_distance, tree

STATIONS, AROUND, LOOP = 34, 22, 64
# u0, v0, u1, v1 on the shoe's picture
LAYOUT = {"upper": (0.01, 0.51, 0.99, 0.99), "side": (0.01, 0.37, 0.99, 0.49), "tread": (0.01, 0.01, 0.49, 0.35), "sock": (0.51, 0.17, 0.99, 0.35),
          "lace": (0.51, 0.09, 0.99, 0.15), "tongue": (0.51, 0.01, 0.74, 0.07), "lining": (0.76, 0.01, 0.99, 0.07)}


def _smooth(values, rounds=3):
    v = np.array(values, float)
    for _ in range(rounds):
        v[1:-1] = 0.25 * v[:-2] + 0.5 * v[1:-1] + 0.25 * v[2:]
    return v


class _Sheet:
    """Gathers points and faces with a place on the picture."""

    def __init__(self):
        self.points, self.tris, self.uvs, self.toe = [], [], [], []

    def grid(self, points, uv, chart, flip=False, skip=None):
        """A grid of points [rows, columns, 3] with its uv from 0 to 1."""
        rows, columns = points.shape[:2]
        base = len(self.points)
        self.points += list(points.reshape(-1, 3))
        u0, v0, u1, v1 = LAYOUT[chart]
        place = np.stack([u0 + (u1 - u0) * uv[..., 0], v0 + (v1 - v0) * uv[..., 1]], -1)
        for i in range(rows - 1):
            for j in range(columns - 1):
                if skip is not None and skip(i, j):
                    continue
                a, b, c, d = (i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)
                for tri in ((a, b, c), (a, c, d)):
                    tri = tri[::-1] if flip else tri
                    self.tris.append([base + r * columns + k for r, k in tri])
                    self.uvs.append([place[t] for t in tri])


def _tube(path, radius, sides=6, flat=0.6):
    """A flat lace along a path."""
    path = np.asarray(path)
    along = np.gradient(path, axis=0)
    along /= np.linalg.norm(along, axis=1, keepdims=True)
    up = np.array([0.0, 0.0, 1.0])
    rings = []
    for p, t in zip(path, along):
        side = np.cross(t, up)
        side /= max(np.linalg.norm(side), 1e-6)
        over = np.cross(side, t)
        a = np.linspace(0, 2 * math.pi, sides + 1)
        rings.append(p + radius * (np.cos(a)[:, None] * side + flat * np.sin(a)[:, None] * over))
    return np.array(rings)


def shoe(body, skeleton, side):
    """One shoe in the rest pose, in armature space."""
    index, rest = skeleton["index"], skeleton["matrices"]
    sign = 1 if side == "Left" else -1
    ankle, ball = rest[index[side + "Foot"]][:3, 3], rest[index[side + "ToeBase"]][:3, 3]
    follows = body.weights[:, index[side + "Foot"]] + body.weights[:, index[side + "ToeBase"]] > 0.5
    foot = body.points[follows]
    ahead = np.array([ball[0] - ankle[0], ball[1] - ankle[1], 0.0])
    ahead /= np.linalg.norm(ahead)
    out = np.array([-ahead[1], ahead[0], 0.0]) * 1.0
    if out[0] * sign < 0:
        out = -out  # outward, away from the other foot
    f, s, z = foot @ ahead, foot @ out, foot[:, 2]
    sole_z = np.percentile(z, 1)
    heel, toe = f.min() - 0.006, f.max() + 0.011
    length = toe - heel
    t = np.linspace(0, 1, STATIONS)
    low, high, top = np.empty(STATIONS), np.empty(STATIONS), np.empty(STATIONS)
    for i, x in enumerate(t):
        near = np.abs((f - heel) / length - x) < 0.05
        flat = near & (z < sole_z + 0.055)
        low[i], high[i] = (s[flat].min(), s[flat].max()) if flat.any() else (np.nan, np.nan)
        top[i] = z[near].max() if near.any() else np.nan
    for v in (low, high, top):
        bad = np.isnan(v)
        v[bad] = np.interp(t[bad], t[~bad], v[~bad])
    low, high = _smooth(low - 0.0045, 4), _smooth(high + 0.0055, 4)
    middle, half = (low + high) / 2, (high - low) / 2
    full = half.max()
    half = np.maximum(half, full * np.interp(t, [0, 0.15, 0.35, 0.7, 1], [0.66, 0.72, 0.72, 1.0, 0.75]))
    # Round both ends off in plan.
    cap = np.minimum(np.sqrt(np.clip(1 - ((0.13 - t) / 0.13).clip(0) ** 2, 0, 1)), np.sqrt(np.clip(1 - ((t - 0.80) / 0.20).clip(0) ** 2.2, 0, 1)))
    half = np.maximum(half * cap, 0.002)
    middle = _smooth(middle, 6)
    stack = np.interp(t, [0, 0.25, 0.6, 1], [0.031, 0.031, 0.025, 0.019])  # midsole under the foot
    rocker = 0.026 * np.clip((t - 0.66) / 0.34, 0, 1) ** 1.9 + 0.012 * np.clip((0.12 - t) / 0.12, 0, 1) ** 1.5
    floor_z = sole_z - stack
    sheet = _Sheet()
    place = lambda ff, ss, zz: np.stack(np.broadcast_arrays(ff, ss, zz), -1) @ np.stack([ahead, out, [0, 0, 1]])
    along = heel + t * length

    # Midsole: a loop round the outline in rows, bulging out below the foot.
    def outline(k):
        """Position round the sole, 0 to 1: heel, outer side, toe, inner side."""
        k = k % 1.0
        x = k * 2 if k < 0.5 else 2 - k * 2
        x = 0.5 - 0.5 * math.cos(math.pi * x)
        return x, (1 if k < 0.5 else -1)

    loop = [outline(k / LOOP) for k in range(LOOP + 1)]
    lx = np.array([x for x, _ in loop])
    ls = np.array([d for _, d in loop])
    mid, hw = np.interp(lx, t, middle), np.interp(lx, t, half)
    zt, zb = np.full(LOOP + 1, sole_z), sole_z - np.interp(lx, t, stack) + np.interp(lx, t, rocker)
    zt = zt + 0.007 + 0.006 * np.clip((0.2 - lx) / 0.2, 0, 1) + np.interp(lx, t, rocker) * 0.55
    ff = heel + lx * length
    rows = []
    shape = ((0.000, 1.0), (0.0025, 0.86), (0.0048, 0.55), (0.0040, 0.24), (0.0006, 0.06), (-0.0035, 0.0))
    for push, up in shape:
        end = (lx - 0.5) * 2
        rows.append(place(ff + push * end, mid + ls * (hw + push), zb + (zt - zb) * up))
    rows = np.array(rows)
    v = np.linspace(1, 0, len(rows))[:, None] * np.ones(LOOP + 1)
    u = np.ones(len(rows))[:, None] * np.linspace(0, 1, LOOP + 1)
    sheet.grid(rows, np.stack([u, v], -1), "side", flip=sign < 0)
    # Tread: across the bottom.
    across = np.linspace(-1, 1, 9)
    pad = np.array([place(along, middle + a * (half - 0.0035), floor_z + rocker - 0.0016 * (1 - a * a)) for a in across])
    grid = np.stack([np.ones((9, 1)) * t[None], (across[:, None] * half[None] / full) * 0.5 + 0.5], -1)
    sheet.grid(pad, grid, "tread", flip=sign > 0)

    # Upper.
    height = np.maximum(_smooth(top - sole_z + 0.006, 3), 0.02)
    instep = np.interp(0.44, t, height)
    height = np.minimum(height, np.interp(t, [0, 0.44, 0.58, 0.72, 0.86, 0.95, 1], [instep, instep, 0.078, 0.060, 0.047, 0.036, 0.006]))
    height[t > 0.9] *= np.sqrt(np.clip(1 - ((t[t > 0.9] - 0.9) / 0.1) ** 2, 0, 1)) * 0.85 + 0.15
    collar = np.interp(t, [0, 0.04, 0.14, 0.27, 0.38, 0.46], [0.090, 0.092, 0.072, 0.064, 0.078, instep])
    opening = int(np.searchsorted(t, 0.42))
    base = sole_z + 0.005 + rocker * 0.55
    phi = np.linspace(0, math.pi, AROUND + 1)
    upper = np.empty((STATIONS, AROUND + 1, 3))
    lips = {}
    ankle_s = ankle @ out
    for i in range(STATIONS):
        if i >= opening:
            c, sn = np.cos(phi), np.sin(phi)
            ss = middle[i] + half[i] * 0.985 * np.sign(c) * np.abs(c) ** 0.86
            zz = base[i] + height[i] * sn ** np.interp(t[i], [0.4, 0.75, 1], [0.95, 0.72, 0.6])
            upper[i] = place(np.full_like(ss, along[i]), ss, zz)
        else:
            # A wall on each side, leaning in to the ankle and stopping at the collar.
            walls = []
            for d in (1, -1):
                k = np.linspace(0, 1, AROUND // 2 + 1)
                lean = half[i] * 0.985 + 0.002 * np.sin(k * math.pi)
                inner = np.interp(t[i], [0, 0.05, 0.2, 0.4], [0.010, 0.022, 0.033, 0.036])
                edge = ankle_s - middle[i] + d * inner
                ss = middle[i] + d * lean * (1 - k ** 1.6) + edge * k ** 1.6
                walls.append(np.stack([np.full_like(ss, along[i]) + 0.005 * np.sin(k * math.pi) * (-1 if t[i] < 0.06 else 0), ss, base[i] + collar[i] * k], -1))
            full_wall = np.concatenate([walls[0], walls[1][::-1][1:]])
            # The two walls meet only in the numbering: the faces between them are left out.
            upper[i] = place(full_wall[:, 0], full_wall[:, 1], full_wall[:, 2])
            lips[i] = (walls[0][-1], walls[1][-1])
    uv = np.stack(np.broadcast_arrays(t[:, None], phi[None] / math.pi), -1)
    gap = AROUND // 2
    # Columns next to the gap hold each wall's own lip.
    left, right = upper[:, : gap + 1].copy(), upper[:, gap:].copy()
    for i, (a, b) in lips.items():
        left[i, -1], right[i, 0] = place(*a), place(*b)
    sheet.grid(left, uv[:, : gap + 1], "upper", flip=sign < 0)
    sheet.grid(right, uv[:, gap:], "upper", flip=sign < 0)
    # Close the heel.
    heel_loop = np.array([np.stack([a[0], b[-1]]) for a, b in zip([left[0]], [right[0]])])
    del heel_loop
    back = np.stack([left[0], right[0][::-1]])
    sheet.grid(back, np.stack([np.zeros((2, gap + 1)), np.linspace(0, 0.5, gap + 1)[None] * np.ones((2, 1))], -1), "upper", flip=sign > 0)
    # Padded collar: over the lip and down inside.
    rim = [left[i, -1] for i in range(opening - 1, -1, -1)] + [right[i, 0] for i in range(opening)]
    rim = np.array(rim)
    centre = place(np.array([along[int(opening * 0.45)]]), np.array([ankle_s]), np.array([0.0]))[0]
    inward = centre - rim
    inward[:, 2] = 0
    inward /= np.maximum(np.linalg.norm(inward, axis=1, keepdims=True), 1e-6)
    roll = [rim, rim + inward * 0.002 + [0, 0, 0.0035], rim + inward * 0.006 + [0, 0, 0.003], rim + inward * 0.008 - [0, 0, 0.004], rim + inward * 0.006 - [0, 0, 0.03]]
    roll = np.array(roll)
    guv = np.stack(np.meshgrid(np.linspace(0, 1, roll.shape[1]), np.linspace(1, 0, len(roll))), -1)
    sheet.grid(roll, guv, "lining", flip=sign < 0)

    # Tongue and laces over the instep.
    over = lambda x, a, lift: place(
        np.interp(x, t, along), np.interp(x, t, middle) + np.interp(x, t, half) * 0.985 * np.sign(math.cos(a)) * abs(math.cos(a)) ** 0.86,
        np.interp(x, t, base) + np.interp(x, t, height) * math.sin(a) ** np.interp(x, [0.4, 0.75, 1], [0.95, 0.72, 0.6]) + lift)
    tx, ta = np.linspace(0.33, 0.50, 6), np.linspace(1.05, math.pi - 1.05, 7)
    tongue = np.array([[over(max(x, 0.43), a, 0.002) - ahead * (max(x, 0.43) - x) * length * 0.75 + np.array([0, 0, 1]) * (max(x, 0.43) - x) * length * 0.95 for a in ta] for x in tx])
    sheet.grid(tongue, np.stack(np.meshgrid(np.linspace(0, 1, 7), np.linspace(1, 0, 6)), -1), "tongue", flip=sign < 0)
    eyes = np.linspace(0.45, 0.66, 6)
    lace = lambda path, r=0.0024: sheet.grid(_tube(path, r), np.stack(np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, len(path))), -1), "lace", flip=False)
    a0, a1 = 0.98, math.pi - 0.98
    for i, x in enumerate(eyes):
        lace([over(x, a, 0.003) for a in np.linspace(a0, a1, 9)])
        if i:
            for d in (1, -1):
                ends = (a0, a1) if d > 0 else (a1, a0)
                lace([over(eyes[i - 1] + (x - eyes[i - 1]) * k, ends[0] + (ends[1] - ends[0]) * k, 0.005) for k in np.linspace(0, 1, 9)])
    knot = over(0.455, math.pi / 2, 0.006)
    for d in (1, -1):
        a = np.linspace(0, 1, 11)
        loop_ = [knot + out * d * (0.030 * math.sin(math.pi * k)) + ahead * (0.016 * math.sin(2 * math.pi * k) + 0.004) + np.array([0, 0, 1]) * (0.006 * math.sin(math.pi * k) - 0.012 * k * (1 - k) * 2) for k in a]
        lace(loop_, 0.0022)
        lace([knot + out * d * 0.030 * k + ahead * 0.022 * k - np.array([0, 0, 1]) * 0.016 * k ** 2 for k in np.linspace(0, 1, 6)], 0.002)

    points = np.array(sheet.points)
    # The shoe bends where the toes do.
    bend = (points @ ahead - ball @ ahead + 0.004) / 0.034
    toe_share = np.clip(bend, 0, 1)
    toe_share = toe_share * toe_share * (3 - 2 * toe_share)
    weights = np.zeros((len(points), body.weights.shape[1]))
    weights[:, index[side + "ToeBase"]] = toe_share
    weights[:, index[side + "Foot"]] = 1 - toe_share
    part = Part(points, sheet.tris, sheet.uvs, weights)
    face_out(part)
    return part


def face_out(part):
    """Nothing to guess: each sheet was wound for the left foot and flipped for the right."""
    part.normal = vertex_normals(part.points, part.tris)


def sock(human, skeleton, body, marks, side, tall):
    """A ribbed sock from inside the shoe to `tall` metres above the ankle."""
    bones, index = skeleton["names"], skeleton["index"]
    surface = tree(body.points, body.tris)
    sign = 1 if side == "Left" else -1
    ankle = marks["ankle"][2]
    top = ankle + tall
    part = cut(human, bones, "sock", lambda c, arm: c.x * sign > 0.0 and ankle - 0.035 < c.z < top + 0.04 and arm < 0.3, lambda c, arm: c.z - top,
               lambda c: 0.0026 + 0.0012 * max(0, 1 - abs(top - c.z) / 0.012), 2, surface, 1)
    g = Garment("sock", part, None, edge_distance(part))
    g.normal = vertex_normals(part.points, part.tris)
    add_hems(g, 0.0022)
    points = g.part.points
    centre = skeleton["matrices"][index[side + "Foot"]][:3, 3]
    p = points[g.part.tris]
    turn = np.mod(np.arctan2(p[..., 1] - centre[1] - 0.01, p[..., 0] - centre[0]), 2 * math.pi) / (2 * math.pi)
    wide = turn.max(1) - turn.min(1) > 0.5
    turn[wide] = np.where(turn[wide] < 0.5, turn[wide] + 1, turn[wide])
    u0, v0, u1, v1 = LAYOUT["sock"]
    rise = (p[..., 2] - points[:, 2].min()) / (top - points[:, 2].min())
    g.part.uvs = np.stack([u0 + (u1 - u0) * turn / max(turn.max(), 1), v0 + (v1 - v0) * rise], -1)
    g.part.normal = g.normal
    return g.part


def join(parts):
    """Several parts as one."""
    points, tris, uvs, weights, normals, at = [], [], [], [], [], 0
    for p in parts:
        points.append(p.points)
        tris.append(p.tris + at)
        uvs.append(p.uvs)
        weights.append(p.weights)
        normals.append(p.normal)
        at += len(p.points)
    whole = Part(np.concatenate(points), np.concatenate(tris), np.concatenate(uvs), np.concatenate(weights))
    whole.normal = np.concatenate(normals)
    return whole
