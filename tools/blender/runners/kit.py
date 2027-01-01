"""Running kit that moves: cut from the body's own surface, eased off it, simulated as cloth through the stride, and kept as
a few shapes that are mixed again at any moment of the loop."""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

from body import Part, blend, limit_weights, vertex_normals

SHAPES = 7  # how many cloth shapes are kept for each garment


class Garment:
    """One garment in the rest pose, with the shapes its cloth takes through a stride."""

    def __init__(self, name, part, charts, edge):
        self.name, self.part, self.charts, self.edge = name, part, charts, edge
        self.shapes = self.shape_normals = self.mix = None


def landmarks(rig):
    bones = rig.data.bones
    head = lambda n: np.array(bones[n].head_local)
    marks = dict(hip=head("LeftUpLeg"), knee=head("LeftLeg"), ankle=head("LeftFoot"), shoulder=head("LeftArm"), elbow=head("LeftForeArm"),
                 neck=head("Neck"), wrist=head("LeftHand"))
    marks["waist"] = marks["hip"][2] + 0.085
    return marks


ARMS = ("LeftArm", "RightArm", "LeftForeArm", "RightForeArm", "LeftHand", "RightHand", "LeftFingerBase", "RightFingerBase",
        "LeftHandFinger1", "RightHandFinger1", "LThumb", "RThumb")


def _slice(bm, outside):
    """Cut a mesh clean along the line where `outside` of a point is nought, and drop what lies beyond it."""
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    value = {v: outside(v) for v in bm.verts}
    for v, x in value.items():
        if abs(x) < 0.0012:
            value[v] = 0.0
    on = [v for v, x in value.items() if x == 0.0]
    for e in bm.edges[:]:
        a, b = e.verts
        if value[a] * value[b] < 0:
            _, new = bmesh.utils.edge_split(e, a, value[a] / (value[a] - value[b]))
            value[new] = 0.0
            on.append(new)
    bmesh.ops.connect_verts(bm, verts=on)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if value.get(v, 0.0) > 0], context="VERTS")


def cut(human, bones, name, keep, outside, ease, relax, surface, finer=1):
    """The body's faces where `keep`, trimmed clean by `outside`, relaxed so cloth spans hollows, and eased off the skin.

    Both are told how much a place belongs to an arm, from 0 to 1."""
    for m in human.modifiers:
        m.show_viewport = m.type == "MASK"
    graph = bpy.context.evaluated_depsgraph_get()
    graph.update()
    mesh = bpy.data.meshes.new_from_object(human.evaluated_get(graph), preserve_all_data_layers=True, depsgraph=graph)
    for m in human.modifiers:
        m.show_viewport = True
    bm = bmesh.new()
    bm.from_mesh(mesh)
    layer = bm.verts.layers.deform.active
    arms = {g.index for g in human.vertex_groups if g.name in ARMS}
    on_arm = lambda v: sum(w for g, w in v[layer].items() if g in arms)
    drop = [f for f in bm.faces if not keep(f.calc_center_median(), sum(on_arm(v) for v in f.verts) / len(f.verts))]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    # The body has very small faces on the chest. Cloth made of them puckers there.
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.009)
    for _ in range(finer):
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True, smooth=0.6)
    _slice(bm, lambda v: outside(v.co, on_arm(v)))
    _largest_piece(bm)
    bm.normal_update()
    inner = [v for v in bm.verts if not v.is_boundary]
    rim = [v for v in bm.verts if v.is_boundary]
    for _ in range(6):  # an even hem, not the body's own edge loops
        places = {v: v.co.copy() for v in rim}
        for v in rim:
            near = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
            if len(near) == 2:
                v.co = places[v] * 0.5 + (places[near[0]] + places[near[1]]) * 0.25
    for round_ in range(relax):
        bmesh.ops.smooth_vert(bm, verts=inner, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        if round_ % 3 == 2 or round_ == relax - 1:
            _push_out(bm.verts, surface, ease)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.verts.index_update()
    layer = bm.verts.layers.deform.active
    names = [g.name for g in human.vertex_groups]
    index = {b: i for i, b in enumerate(bones)}
    points = np.array([v.co for v in bm.verts])
    tris = np.array([[v.index for v in f.verts] for f in bm.faces])
    weights = np.zeros((len(points), len(bones)))
    for v in bm.verts:
        for group, value in v[layer].items():
            bone = index.get(names[group]) if group < len(names) else None
            if bone is not None:
                weights[v.index, bone] = value
    bm.free()
    bpy.data.meshes.remove(mesh)
    weights /= np.maximum(weights.sum(1, keepdims=True), 1e-9)
    weights = _soft_weights(weights, tris, 4)
    bones_, values = limit_weights(weights)  # the same few bones here as in the file, or the cloth fits only here
    weights = np.zeros_like(weights)
    np.put_along_axis(weights, bones_, values, 1)
    part = Part(points, tris, np.zeros((len(tris), 3, 2)), weights)
    return part


def _hang(part, full, fade, drop, legs=None):
    """Let cloth span the hollows of the body and fall straight from its widest place, where the first cut lies on every curve.

    It does so whole below the height `full` and not at all above `fade`. `drop` is how far above itself a point looks for that place. Below `legs` each leg has cloth of its own."""
    p = part.points
    trunk = np.abs(p[:, 0]) < 0.25  # sleeves keep their shape
    angles = np.linspace(-math.pi, math.pi, 96, endpoint=False)
    way = np.stack([np.cos(angles), np.sin(angles)], 1)
    out = p.copy()
    for i in np.flatnonzero(trunk & (p[:, 2] < fade)):
        z = p[i, 2]
        near = p[trunk & (p[:, 2] > z - 0.012) & (p[:, 2] < z + drop)][:, :2]
        middle = np.array([0.0, (near[:, 1].max() + near[:, 1].min()) / 2])
        flat = p[i, :2] - middle
        size = math.hypot(*flat)
        facing = way @ (flat / size)
        ahead = facing > 0.2
        reach = (((near - middle) @ way[ahead].T).max(0) / facing[ahead]).min()
        share = min(max((fade - z) / (fade - full), 0), 1)
        if legs is not None:
            share *= min(max((z - legs) / 0.05, 0), 1)
        out[i, :2] = middle + flat / size * (size + max(reach - size, 0) * share * 0.94)
    part.points = out


def _relax(part, fade, rounds=40):
    """Spread the points evenly below `fade`. Where cloth now spans a hollow, they were cut close together and partly folded."""
    edges = np.concatenate([part.tris[:, [0, 1]], part.tris[:, [1, 2]], part.tris[:, [2, 0]]])
    edges = np.unique(np.sort(edges, 1), axis=0)
    rim = boundary(part.tris)
    on_rim = np.zeros(len(part.points), bool)
    on_rim[rim] = True
    inner = edges[~(on_rim[edges[:, 0]] & on_rim[edges[:, 1]])]
    share = np.clip((fade - part.points[:, 2]) / 0.05, 0, 1) * (np.abs(part.points[:, 0]) < 0.25)

    def spread(values, pairs, who):
        total, count = np.zeros_like(values), np.zeros(len(values))
        for a, b in (pairs.T, pairs.T[::-1]):
            np.add.at(total, a, values[b])
            np.add.at(count, a, 1)
        ready = who & (count > 0)
        out = values.copy()
        out[ready] += (total[ready] / count[ready][:, None] - values[ready]) * 0.5 * share[ready][:, None]
        return out

    weights = part.weights
    for _ in range(rounds):
        part.points = spread(spread(part.points, inner, ~on_rim), rim, on_rim)
        weights = spread(spread(weights, inner, ~on_rim), rim, on_rim)
    bones, values = limit_weights(weights)
    part.weights = np.zeros_like(weights)
    np.put_along_axis(part.weights, bones, values, 1)


def _drape(part, top, share=0.65):
    """Let a loose shirt fall from the chest and shoulder blades to the hips, and not follow the waist between them."""
    p = part.points
    trunk = np.flatnonzero((np.abs(p[:, 0]) < 0.25) & (p[:, 2] < top))
    middle = np.array([0.0, p[trunk, 1].mean()])
    flat = p[trunk, :2] - middle
    size = np.linalg.norm(flat, axis=1)
    turn = np.arctan2(flat[:, 1], flat[:, 0])
    z = p[trunk, 2]
    out = size.copy()
    for i in range(len(trunk)):
        near = np.abs(np.angle(np.exp(1j * (turn - turn[i])))) < 0.16
        # The lowest straight line over everything above and below this point, seen from the side.
        line = np.inf
        for slope in np.linspace(-0.5, 0.5, 21):
            line = min(line, (size[near] - slope * (z[near] - z[i])).max())
        fade = min((top - z[i]) / 0.10, 1)
        out[i] += max(line - size[i], 0) * share * fade
    part.points[trunk, :2] = middle + flat / size[:, None] * out[:, None]


def _smooth_rims(g):
    """Draw collar, armholes and hems as one soft line, in the middle shape and in every change of it."""
    rim = boundary(g.part.tris)
    points = np.unique(rim)
    place = np.full(len(g.part.points), -1)
    place[points] = np.arange(len(points))
    a, b = place[rim[:, 0]], place[rim[:, 1]]
    share = np.eye(len(points)) * 0.5
    np.add.at(share, (a, b), 0.25)
    np.add.at(share, (b, a), 0.25)
    share /= share.sum(1, keepdims=True)
    share = np.linalg.matrix_power(share, 12)
    g.part.points[points] = share @ g.part.points[points]
    for shape in g.shapes:
        shape[points] = share @ shape[points]


def _soft_weights(weights, tris, rounds):
    """Cloth turns a corner more slowly than skin: spread the weights over its neighbours."""
    edges = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
    edges = np.concatenate([edges, edges[:, ::-1]])
    count = np.zeros(len(weights))
    np.add.at(count, edges[:, 0], 1)
    for _ in range(rounds):
        total = np.zeros_like(weights)
        np.add.at(total, edges[:, 0], weights[edges[:, 1]])
        weights = 0.5 * weights + 0.5 * total / np.maximum(count, 1)[:, None]
    return weights


def _largest_piece(bm):
    seen, best = set(), []
    for first in bm.verts:
        if first in seen:
            continue
        stack, piece = [first], []
        seen.add(first)
        while stack:
            v = stack.pop()
            piece.append(v)
            for e in v.link_edges:
                other = e.other_vert(v)
                if other not in seen:
                    seen.add(other)
                    stack.append(other)
        if len(piece) > len(best):
            best = piece
    keep = set(best)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in keep], context="VERTS")


def _push_out(verts, surface, ease):
    for v in verts:
        near, normal, _, distance = surface.find_nearest(v.co)
        if near is None:
            continue
        outside = (v.co - near).dot(normal)
        want = ease(v.co)
        if outside < want:
            v.co = near + normal * want


def tree(points, tris):
    return BVHTree.FromPolygons([Vector(p) for p in points], [list(t) for t in tris])


def edge_distance(part):
    """How far each point is from the nearest hem, in metres."""
    rim = boundary(part.tris)
    points = np.unique(rim)
    kd = KDTree(len(points))
    for i, p in enumerate(points):
        kd.insert(Vector(part.points[p]), i)
    kd.balance()
    return np.array([kd.find(Vector(p))[2] for p in part.points])


def boundary(tris):
    """Edges with one face, in the face's own direction."""
    edges = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
    _, first, count = np.unique(np.sort(edges, 1), axis=0, return_index=True, return_counts=True)
    return edges[first[count == 1]]


def _add(count, index, values):
    """Sum rows of `values` into `count` rows by `index`."""
    return np.stack([np.bincount(index, values[:, i], count) for i in range(values.shape[1])], 1)


def _calm(offset, edges, degree, free, rounds):
    """Smooth how far each point of cloth has left its anchor, so that folds are soft and no face turns over."""
    for _ in range(rounds):
        near = _add(len(offset), edges[:, 0], offset[edges[:, 1]]) + _add(len(offset), edges[:, 1], offset[edges[:, 0]])
        offset = offset + (near / degree - offset) * 0.5 * np.minimum(free * 3, 1)
    return offset


def _clear(points, surface, room):
    """How far each point must go, and which way, to stand `room` outside a surface."""
    push = np.zeros_like(points)
    for i, p in enumerate(points):
        at, out, _, far = surface.find_nearest(Vector(p), 0.06)
        if at is not None:
            short = room - (Vector(p) - at).dot(out)
            if short > 0:
                push[i] = np.array(out) * short
    return push


def simulate(garments, skeleton, body, below, poses, seconds, speed, pins, seed):
    """Run each garment through the stride as cloth and keep the last one.

    Every point of cloth has an anchor: where it would be if it followed the skin. It is pulled by its neighbours, its
    weight and the air the runner meets. It may hang, swing and fold away from the anchor, but never through the skin under it,
    nor a top through the shorts under it.
    """
    steps = len(poses)
    inverse = np.linalg.inv(skeleton["matrices"])
    moves = poses @ inverse
    sub, rounds = 5, 9
    dt = seconds / steps / sub
    under = None
    if below is not None:
        under = below.part.tris, np.array([blend(below.part.points, below.part.weights, m)[0] for m in moves])
    arms = [i for name, i in skeleton["index"].items() if "Arm" in name or "Hand" in name or "Thumb" in name or "Finger" in name]
    skin_tree = tree(body.points, body.tris)
    gravity = np.array([0.0, 0.0, -9.81])
    for g in garments:
        part, count = g.part, len(g.part.points)
        edges, length, bends, across = _springs(part)
        degree = np.maximum(np.bincount(edges.ravel(), minlength=count), 1)[:, None]
        # Which way is out, without the navel and the other small hollows that cloth spans.
        normal = _calm(vertex_normals(part.points, part.tris), edges, degree, np.ones((count, 1)), 16 if g.name == "top" else 2)
        normal /= np.linalg.norm(normal, axis=1, keepdims=True)
        anchors, outs, backs = np.empty((steps, count, 3)), np.empty((steps, count, 3)), np.empty((steps, count, 4, 4))
        for k in range(steps):
            anchors[k], joined = blend(part.points, part.weights, moves[k])
            outs[k] = np.einsum("vij,vj->vi", joined[:, :3, :3], normal)
            outs[k] /= np.linalg.norm(outs[k], axis=1, keepdims=True)
            backs[k] = np.linalg.inv(joined)
        bend_degree = np.maximum(np.bincount(bends.ravel(), minlength=count), 1)[:, None]
        held = np.clip(pins[g.name](part.points), 0, 1)[:, None]
        free = 1 - held
        slack = np.clip(g.ease - 0.0035, 0.0, 0.012)[:, None]  # how far cloth may sink towards the skin
        most = (0.010 + (0.044 if g.name == "top" else 0.040) * free * np.clip(g.hang, 0, 1)[:, None])  # and how far it may leave its anchor
        now, last = anchors[0].copy(), anchors[-1].copy()
        phase = np.random.default_rng(seed).random(3) * 6.28
        kept = []
        for tick in range(steps * sub * 4):
            k, j = divmod(tick, sub)
            mix = j / sub
            a0, a1 = k % steps, (k + 1) % steps
            anchor = anchors[a0] * (1 - mix) + anchors[a1] * mix
            out = outs[a0] * (1 - mix) + outs[a1] * mix
            velocity = (now - last) / dt
            limit = np.linalg.norm(velocity, axis=1, keepdims=True)
            velocity *= np.minimum(1, 9 / np.maximum(limit, 1e-6))
            gust = 1 + 0.35 * np.sin(anchor[:, 2:3] * 23 + tick * dt * 31 + phase[0]) * np.sin(anchor[:, :1] * 31 + tick * dt * 17 + phase[1])
            air = np.array([0.0, -speed, 0.0]) * gust - velocity
            face = (air * out).sum(1, keepdims=True)
            push = gravity + out * face * np.abs(face) * 2.2 + air * 1.3
            last = now
            now = now + velocity * dt * 0.992 + push * dt * dt
            now = anchor * held + now * free
            for _ in range(rounds):
                d = now[edges[:, 1]] - now[edges[:, 0]]
                size = np.linalg.norm(d, axis=1)
                stretch = size - length
                fix = d * (np.where(stretch > 0, 0.48, 0.16) * stretch / np.maximum(size, 1e-9))[:, None]
                move = _add(count, edges[:, 0], fix) - _add(count, edges[:, 1], fix)
                d = now[bends[:, 1]] - now[bends[:, 0]]
                size = np.linalg.norm(d, axis=1)
                fix = d * (0.10 * (size - across) / np.maximum(size, 1e-9))[:, None]
                bend = _add(count, bends[:, 0], fix) - _add(count, bends[:, 1], fix)
                now = now + (move / degree * 1.7 + bend / bend_degree) * free
                away = now - anchor
                depth = (away * out).sum(1, keepdims=True)
                away = away + out * np.maximum(-slack - depth, 0)
                size = np.linalg.norm(away, axis=1, keepdims=True)
                now = anchor + away * np.minimum(1, most / np.maximum(size, 1e-9))
            if k >= steps * 2 and j == 0:
                kept.append(now.copy())
        before, final = np.array(kept[:steps]), np.array(kept[steps:])
        ease = np.clip((np.arange(steps) - (steps - 12)) / 11, 0, 1)[:, None, None]
        loop = final * (1 - ease) + before * ease  # the last step leads back into the first
        local = np.einsum("kvij,kvj->kvi", backs[:, :, :3, :3], loop) + backs[:, :, :3, 3]
        # Skin slides under cloth at the shoulders: cloth stays outside the skin that it lay over at first.
        rest = part.points.copy()
        lay = body.tris[[skin_tree.find_nearest(Vector(p))[2] for p in rest]]
        touch = np.array([_corner_shares(p, body.points[t]) for p, t in zip(rest, lay)])
        least = np.empty((steps, count))
        for k in range(steps):
            at = np.einsum("vc,vci->vi", touch, blend(body.points, body.weights, moves[k])[0][lay])
            at = np.einsum("vij,vj->vi", backs[k][:, :3, :3], at) + backs[k][:, :3, 3]
            least[k] = np.maximum(((at - rest) * normal).sum(1) + 0.0045 + 0.004 * np.clip(1 - g.edge / 0.03, 0, 1), -slack[:, 0])
        if under is None:  # shorts lie over the legs themselves
            legs = body.tris[(body.points[body.tris][:, :, 2] < rest[:, 2].max() + 0.02).all(1) & (body.weights[:, arms].sum(1)[body.tris] < 0.1).all(1)]
            under = legs, np.array([blend(body.points, body.weights, m)[0] for m in moves])
        trees = [tree(p, under[0]) for p in under[1]]
        low = np.flatnonzero(rest[:, 2] < (under[1][0][np.unique(under[0])][:, 2].max() + 0.03))

        def out_of_it(offset, k, room):
            """Push what hangs out of the surface under it at one step: a top out of the shorts, shorts out of the legs."""
            turned = np.linalg.inv(backs[k][low])
            at = np.einsum("vij,vj->vi", turned[:, :3, :3], rest[low] + offset[low]) + turned[:, :3, 3]
            push = _clear(at, trees[k], room)
            if g.name == "bottom":  # between the legs the nearest skin may be the other leg's
                push[normal[low, 0] * np.sign(rest[low, 0]) < 0.1] = 0
            return np.einsum("vij,vj->vi", backs[k][low][:, :3, :3], push)

        moved = np.empty_like(local)
        for k in range(steps):
            offset = _calm(local[k] - rest, edges, degree, free, 7)
            for _ in range(4):
                offset[low] += out_of_it(offset, k, 0.008 if g.name == "top" else 0.006)
                offset += normal * np.maximum(least[k] - (offset * normal).sum(1), 0)[:, None]
                offset = _calm(offset, edges, degree, free, 1)
            offset[low] += out_of_it(offset, k, 0.008 if g.name == "top" else 0.006)
            moved[k] = offset + normal * np.maximum(least[k] - (offset * normal).sum(1), 0)[:, None]
        keep_shapes(g, rest + moved)
        # What the few shapes cannot say is made good by standing a little further off.
        lift = np.zeros_like(rest)
        seen = part.points + np.einsum("ks,svi->kvi", g.mix, g.shapes)
        for _ in range(3):
            short = np.maximum(least - ((seen + lift - rest) * normal).sum(2), 0).max(0)
            for k in range(0, steps, 2):
                need = (out_of_it(seen[k] + lift - rest, k, 0.006 if g.name == "top" else 0.0035) * normal[low]).sum(1)
                short[low] = np.maximum(short[low], need)
            step = _calm(normal * short[:, None], edges, degree, np.ones((count, 1)), 2)
            lift += step + normal * np.maximum(short - (step * normal).sum(1), 0)[:, None]
        if g.name == "top":
            lift += _even_hem(g, lift)
        part.points = part.points + lift
        _smooth_rims(g)
        g.report["lifted"] = float(np.linalg.norm(lift, axis=1).max())
        under = part.tris, np.array([blend(part.points + np.einsum("s,svi->vi", g.mix[k], g.shapes), part.weights, moves[k])[0] for k in range(steps)])


def _even_hem(g, lift):
    """Let the hem run in one soft line and span the hollow of the back, as hanging cloth does, instead of dipping into it."""
    points = g.part.points + lift
    rim = np.unique(boundary(g.part.tris))
    rim = rim[(points[rim, 2] < np.median(points[:, 2]) - 0.1) & (np.abs(points[rim, 0]) < 0.26)]  # not the cuffs
    middle = points[rim, :2].mean(0)
    flat = points[rim, :2] - middle
    turn = np.arctan2(*flat.T)
    apart = np.angle(np.exp(1j * (turn[:, None] - turn[None])))
    near = np.exp(-((apart / 0.30) ** 2))
    near /= near.sum(1, keepdims=True)
    far = np.linalg.norm(points[:, None] - points[rim][None], axis=2)
    share = np.clip(1 - far / 0.07, 0, 1)
    weight = share / np.maximum(share.sum(1, keepdims=True), 1e-9)
    reach = share.max(1, keepdims=True)
    size = np.linalg.norm(flat, axis=1)
    wider = np.maximum(near @ size - size, 0)
    change = np.concatenate([flat / size[:, None] * wider[:, None], (near @ points[rim, 2] - points[rim, 2])[:, None]], 1)
    for shape in range(len(g.shapes)):  # and it moves as one line
        rough = near @ g.shapes[shape][rim] - g.shapes[shape][rim]
        g.shapes[shape] += reach * (weight @ rough)
    return reach * (weight @ change)


def _corner_shares(p, corners):
    """How much of each corner of a triangle makes the point nearest to p."""
    a, b, c = corners
    u, v, w = b - a, c - a, p - a
    uu, uv, vv, wu, wv = u @ u, u @ v, v @ v, w @ u, w @ v
    d = max(uu * vv - uv * uv, 1e-18)
    s, t = (vv * wu - uv * wv) / d, (uu * wv - uv * wu) / d
    share = np.clip([1 - s - t, s, t], 0, 1)
    return share / share.sum()


def _springs(part):
    """Edges of the cloth, and pairs across each edge that resist a sharp crease, with their lengths at rest."""
    edges = np.concatenate([part.tris[:, [0, 1]], part.tris[:, [1, 2]], part.tris[:, [2, 0]]])
    far = np.concatenate([part.tris[:, 2], part.tris[:, 0], part.tris[:, 1]])
    ordered = np.sort(edges, 1)
    unique, index, count = np.unique(ordered, axis=0, return_inverse=True, return_counts=True)
    order = np.argsort(index.reshape(-1), kind="stable")
    start = np.concatenate([[0], np.cumsum(count)[:-1]])
    shared = count == 2
    bends = np.stack([far[order[start[shared]]], far[order[start[shared] + 1]]], 1)
    size = lambda pairs: np.linalg.norm(part.points[pairs[:, 0]] - part.points[pairs[:, 1]], axis=1)
    return unique, size(unique), bends, size(bends)


def keep_shapes(g, local):
    """Reduce the cloth of every step to a middle shape and a few differences, with how much of each at each step."""
    steps = len(local)
    middle = local.mean(0)
    flat = (local - middle).reshape(steps, -1)
    u, s, vt = np.linalg.svd(flat, full_matrices=False)
    mix, shapes = u[:, :SHAPES] * s[:SHAPES], vt[:SHAPES]
    size = np.abs(mix).max(0)
    mix, shapes = mix / size, shapes * size[:, None]
    normals = np.array([vertex_normals(p, g.part.tris) for p in local])
    resting = normals.mean(0)
    fitted, *_ = np.linalg.lstsq(mix, (normals - resting).reshape(steps, -1), rcond=None)
    g.part.points = middle
    g.normal = resting / np.linalg.norm(resting, axis=1, keepdims=True)
    g.shapes, g.shape_normals = shapes.reshape(SHAPES, -1, 3), fitted.reshape(SHAPES, -1, 3)
    g.mix = mix
    left = np.sqrt(((flat - mix @ shapes) ** 2).reshape(steps, -1, 3).sum(2)).max()
    g.report = dict(moves=float(np.sqrt((flat.reshape(steps, -1, 3) ** 2).sum(2)).max()), lost=float(left))


def still(g):
    """A garment that follows the skin and nothing else, such as tights."""
    g.normal = vertex_normals(g.part.points, g.part.tris)
    g.report = dict(moves=0.0, lost=0.0)


def tuck(g, hem):
    """Sink the shorts a little where a top hangs over them, so that no fold brings the waistband through the top."""
    over = np.clip((g.part.points[:, 2] - hem - 0.015) / 0.03, 0, 1)
    g.part.points = g.part.points - g.normal * (0.009 * over)[:, None]


def add_hems(g, thickness=0.0032):
    """Turn every edge in, so collar, cuffs and hems have real thickness."""
    part, normal = g.part, g.normal
    rim = boundary(part.tris)
    on_rim = np.zeros(len(part.points), bool)
    on_rim[rim] = True
    reach = on_rim.copy()
    # A shirt lies on the shoulders: a lining there would cut through them, and its turned edge is enough.
    for _ in range(0 if g.name == "top" else 3):
        touched = reach[part.tris].any(1)
        reach[part.tris[touched]] = True
    inside = np.flatnonzero(reach)
    to = np.full(len(part.points), -1)
    to[inside] = len(part.points) + np.arange(len(inside))
    lining = part.tris[reach[part.tris].all(1)]
    a, b = rim[:, 0], rim[:, 1]
    # The turned edge is lit like the cloth outside. Were it lit like the lining, sun from behind would draw a pale, ragged line.
    turned = np.flatnonzero(on_rim)
    over = np.full(len(part.points), -1)
    over[turned] = len(part.points) + len(inside) + np.arange(len(turned))
    edge = np.concatenate([np.stack([b, a, over[a]], 1), np.stack([b, over[a], over[b]], 1)])
    facing = np.concatenate([-np.ones(len(inside)), np.ones(len(turned))])[:, None]
    inside = np.concatenate([inside, turned])
    part.points = np.concatenate([part.points, part.points[inside] - normal[inside] * thickness])
    part.weights = np.concatenate([part.weights, part.weights[inside]])
    part.tris = np.concatenate([part.tris, edge, to[lining][:, ::-1]])
    g.normal = np.concatenate([normal, normal[inside] * facing])
    g.lining = np.concatenate([np.zeros(len(normal), bool), np.ones(len(inside), bool)])
    g.source = np.concatenate([np.arange(len(normal)), inside])
    if g.shapes is not None:
        g.shapes = np.concatenate([g.shapes, g.shapes[:, inside]], 1)
        g.shape_normals = np.concatenate([g.shape_normals, g.shape_normals[:, inside] * facing], 1)


# The garments -------------------------------------------------------------------------------------------------------------


def make(human, rig, skeleton, body, look):
    """The top and bottoms of one runner in the rest pose, not yet simulated."""
    marks = landmarks(rig)
    bones = skeleton["names"]
    surface = tree(body.points, body.tris)
    top, bottom = look["top"], look["bottom"]
    return [_bottom(human, bones, surface, marks, bottom), _top(human, bones, surface, marks, top)]


def _ramp(x, a, b):
    return max(0.0, min(1.0, (x - a) / (b - a)))


def _bottom(human, bones, surface, marks, spec):
    waist, hip, knee = marks["waist"], marks["hip"][2], marks["knee"][2]
    down = {"split": 0.34, "shorts": 0.50, "half-tights": 0.80, "capri": 1.28, "tights": 1.84}[spec["cut"]]
    hem = hip - (hip - knee) * down if down <= 1 else knee - (knee - marks["ankle"][2]) * (down - 1)
    tight = spec["cut"] in ("half-tights", "capri", "tights")
    wide = spec.get("wide", 1.0)
    band = waist + 0.05  # high enough that no swing of the top uncovers the skin above it

    def keep(c, arm):
        return hem - 0.05 < c.z < band + 0.05 and abs(c.x) < 0.34 and arm < 0.3

    def outside(c, arm):
        # A split short rises at the side; every hem dips a little behind.
        rise = 0.055 * _ramp(abs(c.x), 0.11, 0.18) if spec["cut"] == "split" else 0.0
        return max(c.z - band, hem + rise - c.z)

    def ease(c):
        if tight:
            return 0.0028
        return 0.006 + 0.024 * wide * _ramp(waist - c.z, 0.03, waist - hem) ** 1.2

    part = cut(human, bones, "bottom", keep, outside, ease, 3 if tight else 9, surface, 1)
    if not tight:
        _hang(part, hip + 0.02, band + 0.04, 0.03, hip - 0.05)
    g = Garment("bottom", part, None, edge_distance(part))
    g.tight, g.cut, g.hem, g.waist = tight, spec["cut"], hem, waist
    return g


def _top(human, bones, surface, marks, spec):
    shoulder, neck, waist = marks["shoulder"], marks["neck"], marks["waist"]
    cut_ = spec["cut"]
    low = {"singlet": waist - 0.095, "tee": waist - 0.105, "long": waist - 0.105, "crop": waist + 0.13}[cut_]
    sleeve = {"singlet": None, "crop": None, "tee": 0.62, "long": 1.93}[cut_]
    tight = cut_ == "crop"
    loose = spec.get("loose", 1.0)
    arm = marks["elbow"] - shoulder

    def along_arm(c):
        side = math.copysign(1, c.x)
        p = np.array([c.x * side, c.y, c.z]) - shoulder
        return float(p @ arm / (arm @ arm))

    fore = marks["wrist"] - marks["elbow"]

    def keep(c, on_arm):
        if not (low - 0.05 < c.z < neck[2] + 0.09) and not (on_arm > 0.5 and sleeve is not None):
            return False
        if sleeve is None:
            return on_arm < 0.95
        return on_arm < 0.5 or along_arm(c) < (sleeve + 0.25 if sleeve < 1 else 2.15)

    def outside(c, on_arm):
        collar = (c.y - (neck[1] - 0.05)) * -0.62 + (c.z - (neck[2] - spec.get("scoop", 0.018))) * 0.78
        beyond = [collar, (low - 0.012 * (c.y > 0) - c.z) if on_arm < 0.5 else -1]
        if sleeve is None:
            # An armhole as a tailor cuts it: an oval round the shoulder, deeper behind.
            tall, wide = (0.088, 0.058) if cut_ == "singlet" else (0.080, 0.062)
            oval = 1 - math.hypot((c.y - shoulder[1] - 0.004) / wide, (c.z - shoulder[2] + 0.034) / tall)
            beyond += [oval * 0.06 if abs(c.x) > shoulder[0] * 0.60 else -1, (on_arm - 0.5) * 0.1, abs(c.x) - (shoulder[0] - spec.get("strap", 0.014)) if c.z > shoulder[2] - 0.03 else -1]
        elif on_arm > 0.3:
            side = math.copysign(1, c.x)
            p = np.array([c.x * side, c.y, c.z])
            if sleeve < 1:
                beyond.append(float((p - shoulder - arm * sleeve) @ arm) / float(np.linalg.norm(arm)))
            else:
                beyond.append(float((p - marks["elbow"] - fore * (sleeve - 1)) @ fore) / float(np.linalg.norm(fore)))
        return max(beyond)

    def ease(c):
        base = 0.0050 if tight else 0.007 + 0.013 * loose * _ramp(shoulder[2] - 0.08 - c.z, 0, shoulder[2] - 0.08 - low)
        if sleeve is not None:
            reach = along_arm(c)
            if reach > 0.12:
                base = 0.0055 + 0.008 * loose * _ramp(reach, 0.2, 0.62) * (0.35 if sleeve > 1 else 1)
        return base

    part = cut(human, bones, "top", keep, outside, ease, 4 if tight else 14, surface, 1)
    if not tight:
        _hang(part, waist + 0.02, waist + 0.14, 0.12)
        _relax(part, waist + 0.06)
        _hang(part, waist + 0.02, waist + 0.14, 0.12)
        _drape(part, shoulder[2] - 0.13)
    g = Garment("top", part, None, edge_distance(part))
    g.tight, g.cut, g.hem, g.waist, g.sleeve, g.low = tight, cut_, low, waist, sleeve, low
    return g


def pin_weights(garments, marks):
    """Where each garment is held: a waistband, and the cloth that lies on the shoulders."""
    shoulder = marks["shoulder"]

    def bottom(points):
        return np.clip((points[:, 2] - (marks["waist"] - 0.055)) / 0.025, 0, 1)

    def top(points):
        over = np.clip((points[:, 2] - (shoulder[2] - 0.045)) / 0.05, 0, 1)
        arm = marks["elbow"] - shoulder
        side = np.sign(points[:, 0])
        local = np.stack([points[:, 0] * side, points[:, 1], points[:, 2]], 1) - shoulder
        reach = local @ arm / (arm @ arm)
        on_arm = (reach > 0.1) & (np.abs(points[:, 0]) > shoulder[0])
        return np.where(on_arm, np.clip(1 - (reach - 0.1) / 0.25, 0.04, 1) * 0.3, over)

    return dict(bottom=bottom, top=top)


# Laying the cloth flat ----------------------------------------------------------------------------------------------------

LAYOUT = {  # name: u0, v0, u1, v1 on the kit's picture
    "torso": (0.01, 0.36, 0.99, 0.99), "left-leg": (0.01, 0.01, 0.36, 0.34), "right-leg": (0.38, 0.01, 0.73, 0.34),
    "left-sleeve": (0.75, 0.01, 0.99, 0.17), "right-sleeve": (0.75, 0.18, 0.99, 0.34),
}


def lay_flat(g, marks):
    """Wrap each garment round its own limb and unroll it into its place on the picture. The seam is where a tailor puts it."""
    part = g.part
    points = part.points[g.source] if hasattr(g, "source") else part.points
    points = np.where(g.lining[:, None], points, part.points) if hasattr(g, "lining") else points
    tris = part.tris
    middle = points[tris].mean(1)
    uv = np.zeros((len(tris), 3, 2))
    if g.name == "bottom":
        chart = np.where(middle[:, 0] > 0, 0, 1)
        names = ["left-leg", "right-leg"]
        centres = [np.array([s * 0.085, marks["hip"][1] + 0.005]) for s in (1, -1)]
        seams = [math.pi, 0.0]  # inner leg
        axis = [None, None]
    else:
        arm = marks["elbow"] - marks["shoulder"]
        side = np.sign(middle[:, 0])
        local = np.stack([middle[:, 0] * side, middle[:, 1], middle[:, 2]], 1) - marks["shoulder"]
        on_sleeve = (local @ arm / (arm @ arm) > 0.12) & (np.abs(middle[:, 0]) > marks["shoulder"][0]) & (g.sleeve is not None)
        chart = np.where(on_sleeve, np.where(side > 0, 1, 2), 0)
        names = ["torso", "left-sleeve", "right-sleeve"]
        centres = [np.array([0.0, marks["neck"][1] + 0.01]), None, None]
        seams = [0.0, -math.pi / 2, -math.pi / 2]  # left side, under the arm
        axis = [None, 1, -1]
    for c, name in enumerate(names):
        mine = np.flatnonzero(chart == c)
        if not len(mine):
            continue
        p = points[tris[mine]]
        if axis[c] is None:
            angle = np.arctan2(p[..., 1] - centres[c][1], p[..., 0] - centres[c][0])
            height = p[..., 2]
        else:
            s = axis[c]
            base = marks["shoulder"] * [s, 1, 1]
            line = (marks["wrist"] if g.sleeve > 1 else marks["elbow"]) * [s, 1, 1] - base
            height = -((p - base) @ (line / np.linalg.norm(line)))
            line = line / np.linalg.norm(line)
            front = np.array([0.0, -1.0, 0.0])
            front -= line * (front @ line)
            front /= np.linalg.norm(front)
            over = np.cross(line, front)
            rel = (p - base) - ((p - base) @ line)[..., None] * line
            angle = np.arctan2(rel @ over * s, rel @ front)
        turn = np.mod(angle - seams[c], 2 * math.pi) / (2 * math.pi)
        wide = turn.max(1) - turn.min(1) > 0.5
        turn[wide] = np.where(turn[wide] < 0.5, turn[wide] + 1, turn[wide])
        low, high = height.min(), height.max()
        u0, v0, u1, v1 = LAYOUT[name]
        reach = turn.max()
        uv[mine, :, 0] = u0 + (u1 - u0) * turn / max(reach, 1)
        uv[mine, :, 1] = v0 + (v1 - v0) * (height - low) / (high - low)
    part.uvs = uv
    g.chart = chart
