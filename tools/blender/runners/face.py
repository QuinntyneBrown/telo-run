"""Real heads: face shapes measured from light-stage scans (ICT-FaceKit, MIT), carried onto the body's own head, with the faces they make."""
import glob
import json
import os

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ICT = os.environ["TELO_LOOK"].rstrip("/") + "/dl/ict/FaceXModel/"
CACHE = os.environ["TELO_LOOK"].rstrip("/") + "/scans.npz"
#: Points that both heads share, for the left side: MakeHuman's point, and the place in the 68 landmarks of Multi-PIE.
PAIRS = {42: 6851, 43: 11483, 44: 11467, 45: 6805, 46: 11477, 47: 11480, 35: 7119, 52: 7210, 53: 11943, 54: 7167, 56: 7235}
MIDDLE = {27: 133, 30: 297, 33: 343, 51: 455, 57: 492, 62: 474, 8: 5211}
OTHER_SIDE = {42: 39, 43: 38, 44: 37, 45: 36, 46: 41, 47: 40, 35: 31, 52: 50, 53: 49, 54: 48, 56: 58}
FACE, HEAD = 9409, 11248  # points of the scans' face, and of the face with the head


def _points(path):
    with open(path) as f:
        return np.array([line.split()[1:4] for line in f if line.startswith("v ")], np.float32)


def scans():
    """The mean face, 100 ways in which real faces differ from it, and its expressions, in centimetres."""
    if not os.path.exists(CACHE):
        mean = _points(ICT + "generic_neutral_mesh.obj")[:HEAD]
        tris = []
        with open(ICT + "generic_neutral_mesh.obj") as f:
            for line in f:
                if line.startswith("f "):
                    face = [int(c.split("/")[0]) - 1 for c in line.split()[1:]]
                    if max(face) < HEAD:
                        tris += [(face[0], face[k], face[k + 1]) for k in range(1, len(face) - 1)]
        people = np.stack([_points(p)[:HEAD] - mean for p in sorted(glob.glob(ICT + "identity*.obj"))])
        faces = {os.path.basename(p)[:-4]: _points(p)[:HEAD] - mean for p in glob.glob(ICT + "*.obj") if os.path.basename(p)[0] not in "iP" and "neutral" not in p}
        with open(ICT + "vertex_indices.json") as f:
            marks = json.load(f)["idx_to_landmark_verts"]
        np.savez(CACHE, mean=mean, tris=np.array(tris), people=people, marks=np.array(marks), names=np.array(list(faces)), faces=np.stack(list(faces.values())))
    return np.load(CACHE)


def _similar(a, b):
    """Turn, scale and shift that lay points a on points b as well as a stiff body can."""
    ma, mb = a.mean(0), b.mean(0)
    u, s, v = np.linalg.svd((b - mb).T @ (a - ma))
    flip = np.diag([1, 1, np.sign(np.linalg.det(u @ v))])
    turn = u @ flip @ v
    scale = (s * np.diag(flip)).sum() / ((a - ma) ** 2).sum()
    return scale, turn, mb - scale * turn @ ma


def _warp(at, to, where, soft):
    """A smooth movement of all points that takes `at` to `to`."""
    far = lambda a, b: -np.linalg.norm(a[:, None] - b[None], axis=2)
    n = len(at)
    k = np.zeros((n + 4, n + 4))
    k[:n, :n] = far(at, at) + np.eye(n) * soft
    k[:n, n], k[n, :n] = 1, 1
    k[:n, n + 1:], k[n + 1:, :n] = at, at.T
    w = np.linalg.solve(k, np.concatenate([to - at, np.zeros((4, 3))]))
    return where + far(where, at) @ w[:n] + w[n] + where @ w[n + 1:]


def _spread(values, sure, edges, count, rounds):
    """Carry values from the points that are sure to the others along the mesh, as heat spreads."""
    out = np.where(sure[:, None], values, 0.0)
    have = sure.astype(float)
    a, b = edges.T
    for _ in range(rounds):
        total, weight = np.zeros_like(out), np.zeros(count)
        np.add.at(total, a, out[b] * have[b][:, None]); np.add.at(weight, a, have[b])
        np.add.at(total, b, out[a] * have[a][:, None]); np.add.at(weight, b, have[a])
        fill = ~sure & (weight > 0)
        out[fill] = total[fill] / weight[fill][:, None]
        have[fill] = 1
    return out


class Scan:
    """What the scans say about each point of one body: where it lies on a real face, and how that face changes."""

    def __init__(self, points, faces, body, helpers):
        """`points` is the whole body with its helpers, `faces` its four-sided faces, `body` marks the points that are skin.

        `helpers` names the points that carry what lies in a face: each eye, the lashes, and the mouth with its teeth.
        """
        data = scans()
        self.data = data
        mirror = {}
        for left in PAIRS.values():
            other = points[left] * [-1, 1, 1]
            near = np.flatnonzero(body & (np.abs(points - other).max(1) < 0.004))
            mirror[left] = near[np.argmin(np.linalg.norm(points[near] - other, axis=1))]
        mine = list(PAIRS.values()) + [mirror[v] for v in PAIRS.values()] + list(MIDDLE.values())
        theirs = data["marks"][list(PAIRS) + [OTHER_SIDE[k] for k in PAIRS] + list(MIDDLE)]
        mean = data["mean"].astype(float)
        scale, turn, shift = _similar(mean[theirs], points[mine])
        self.turn = scale * turn
        real = mean @ self.turn.T + shift  # the mean face, in metres, where this head is
        tree = BVHTree.FromPolygons(real.tolist(), data["tris"].tolist())
        eye = points[PAIRS[42]]
        top = points[body, 2].max()
        near = body & (points[:, 2] > eye[2] - 0.16) & (points[:, 1] < eye[1] + 0.13)
        self.near = np.flatnonzero(near)
        head = points[self.near]
        normal = np.zeros_like(points)
        quads = faces[near[faces].all(1)]
        cross = np.cross(points[quads[:, 2]] - points[quads[:, 0]], points[quads[:, 3]] - points[quads[:, 1]])
        for i in range(4):
            np.add.at(normal, quads[:, i], cross)
        normal = normal[self.near] / np.maximum(np.linalg.norm(normal[self.near], axis=1, keepdims=True), 1e-12)
        # First by the shared points, then a few times by whatever surface lies nearest.
        at = _warp(points[mine], real[theirs], head, 2e-4)
        rng = np.random.default_rng(1)
        for _ in range(3):
            found = [tree.find_nearest(Vector(p)) for p in at]
            on, out, face, away = (np.array([list(f[0]) for f in found]), np.array([list(f[1]) for f in found]), np.array([f[2] for f in found]), np.array([f[3] for f in found]))
            good = (away < 0.008) & ((out * normal).sum(1) > 0.5)
            some = rng.permutation(np.flatnonzero(good))[:700]
            at = _warp(np.concatenate([at[some], at[np.isin(self.near, mine)]]), np.concatenate([on[some], at[np.isin(self.near, mine)]]), at, 0.06)
        found = [tree.find_nearest(Vector(p)) for p in at]
        on, out, face, away = (np.array([list(f[0]) for f in found]), np.array([list(f[1]) for f in found]), np.array([f[2] for f in found]), np.array([f[3] for f in found]))
        corner = data["tris"][face]
        a, b, c = (real[corner[:, i]] for i in range(3))
        area = np.cross(b - a, c - a)
        size = (area ** 2).sum(1)
        wb = (np.cross(on - a, c - a) * area).sum(1) / size
        wc = (np.cross(b - a, on - a) * area).sum(1) / size
        self.corner, self.share = corner, np.clip(np.stack([1 - wb - wc, wb, wc], 1), 0, 1)
        self.sure = (away < 0.004) & ((out * normal).sum(1) > 0.55)
        index = np.full(len(points), -1)
        index[self.near] = np.arange(len(self.near))
        q = index[quads]
        self.edges = np.concatenate([q[:, [0, 1]], q[:, [1, 2]], q[:, [2, 3]], q[:, [3, 0]]])
        # The scans hold a face. Towards the crown, the ears and the throat they say less and less.
        ear = np.clip((np.abs(head[:, 0]) - 0.062) / 0.012, 0, 1) * np.clip((head[:, 1] - eye[1] - 0.035) / 0.02, 0, 1)
        self.part = (1 - ear) * np.clip((eye[1] + 0.105 - head[:, 1]) / 0.05, 0, 1) * np.clip((head[:, 2] - eye[2] + 0.125) / 0.04, 0, 1) * np.clip((top + 0.01 - head[:, 2]) / 0.05, 0, 1)
        self.points, self.helpers = points, helpers
        self.count, self.head, self.on = len(points), head, on
        self.report = dict(points=int(len(head)), sure=float(self.sure.mean()), away=float(np.median(away[self.sure])))

    def _whole(self, change, hard):
        change = _spread(change, self.sure, self.edges, len(self.near), 40)
        # Real faces differ in broad, soft ways. Smoothing takes out what a wrong match at a lid or a lip would tear.
        a, b = self.edges.T
        ways = np.maximum(np.bincount(np.concatenate([a, b]), minlength=len(change)), 1)[:, None]
        for _ in range(12):
            total = np.zeros_like(change)
            np.add.at(total, a, change[b])
            np.add.at(total, b, change[a])
            change = change * 0.4 + total / ways * 0.6
        change = change * self.part[:, None]
        out = np.zeros((self.count, 3))
        out[self.near] = change
        # Lashes go with the lid they stand on. An eye and the teeth are hard: each moves as one, with what lies round it.
        for name, at in self.helpers.items():
            away = np.linalg.norm(self.points[at][:, None] - self.head[None], axis=2)
            if name == "lashes":
                near = np.argpartition(away, 6, axis=1)[:, :6]
                share = 1 / (np.take_along_axis(away, near, 1) + 5e-4)
                out[at] = (change[near] * (share / share.sum(1, keepdims=True))[..., None]).sum(1)
            elif hard:
                out[at] = change[away.min(0) < (0.006 if name != "mouth" else 0.012)].mean(0)
        return out

    def _move(self, shape, hard=False):
        """How every point of this body moves when the scanned face changes by `shape`."""
        return self._whole((shape[self.corner] * self.share[..., None]).sum(1) @ self.turn.T, hard)

    def person(self, seed, spread=1.0, towards=0.5):
        """One real-looking person: the mean of the scans, `towards` it, and each measured difference by chance."""
        weights = np.random.default_rng(seed).normal(size=len(self.data["people"])) * spread
        weights = np.clip(weights, -2, 2)
        return self._move(np.tensordot(weights, self.data["people"], 1), True) + self._whole(self.on - self.head, True) * towards

    def expression(self, **parts):
        """A face made of the scans' own expressions, each from 0 to 1. `both` sides unless the name ends in _L or _R."""
        names = list(self.data["names"])
        shape = np.zeros_like(self.data["mean"], float)
        for name, amount in parts.items():
            for n in [name] if name in names else [name + "_L", name + "_R"]:
                shape += self.data["faces"][names.index(n)] * amount
        return self._move(shape)
