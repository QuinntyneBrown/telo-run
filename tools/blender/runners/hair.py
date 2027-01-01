"""Hair grown from each runner's own scalp in thin shells, so that it has depth, a soft edge and single strands, and tails that swing."""
import math

import numpy as np

from body import Part, vertex_normals


LONGEST = 0.08  # metres of hair that a full mark stands for


def skull(joints, body, skeleton):
    """The head's own axes: its middle, and how big it is, from the eyes and the crown."""
    eye = joints["joint-l-eye"]
    head = skeleton["index"]["Head"]
    mine = body.points[body.weights[:, head] > 0.6]
    crown = mine[:, 2].max()
    back, front = mine[mine[:, 2] > eye[2], 1].max(), mine[mine[:, 2] > eye[2], 1].min()
    return dict(eye=eye, crown=crown, front=front, back=back, middle=np.array([0.0, (front + back) / 2 + 0.008, eye[2] + 0.028]))


def _hairline(p, s, high, recede):
    """How far inside the hair a point of the head is, in metres: above nought grows hair."""
    eye = s["eye"]
    depth = (p[:, 1] - s["front"]) / (s["back"] - s["front"])  # 0 at the forehead, 1 at the back
    side = np.abs(p[:, 0])
    line = np.interp(depth, [0.0, 0.10, 0.20, 0.30, 0.40, 0.47, 0.56, 0.66, 0.80, 1.0],
                     [0.060, 0.062, 0.060, 0.046, 0.010, -0.018, 0.014, -0.010, -0.050, -0.062]) + high * np.interp(depth, [0, 0.3, 0.5], [1, 0.8, 0])
    # Never a ruled line: a low middle, and temples that fall back.
    temple = (recede * np.exp(-((side - 0.046) / 0.015) ** 2) - 0.001 * np.exp(-((side / 0.014) ** 2))) * np.clip((0.34 - depth) / 0.08, 0, 1)
    return p[:, 2] - (eye[2] + line + temple)


def _beard(p, s, joints):
    """The same for a beard: jaw, chin and lip, up to the sideburns."""
    eye, mouth = s["eye"], joints["lips"]
    side = np.abs(p[:, 0])
    depth = (p[:, 1] - s["front"]) / (s["back"] - s["front"])
    top = np.interp(side, [0, 0.018, 0.03, 0.05, 0.07], [mouth[2] + 0.021, mouth[2] + 0.018, mouth[2] + 0.004, mouth[2] + 0.002, eye[2] - 0.012])
    under = np.interp(depth, [0, 0.3, 0.5], [mouth[2] - 0.066, mouth[2] - 0.060, mouth[2] - 0.030])
    lips = np.sqrt((side / 0.026) ** 2 + ((p[:, 2] - mouth[2] + 0.002) / 0.0095) ** 2) - 1
    return np.minimum.reduce([top - p[:, 2], p[:, 2] - under, (0.50 - depth) * 0.15, np.where(depth < 0.25, lips * 0.012, 1.0)])


def shells(body, skeleton, joints, spec, beard=False):
    """The scalp that hair grows from: how long it is at each point, how far inside the hairline, and which way it lies."""
    s = skull(joints, body, skeleton)
    normal = vertex_normals(body.points, body.tris)
    inside = _beard(body.points, s, joints) if beard else _hairline(body.points, s, spec.get("high", 0.0), spec.get("recede", 0.011))
    near_head = body.weights[:, skeleton["index"]["Head"]] + body.weights[:, skeleton["index"]["Neck1"]] > 0.4
    # Nothing grows on the ears. Inside, outside and the soft edge between are one smooth measure, cut by the page and not here.
    x, y, z = np.abs(body.points[:, 0]), body.points[:, 1], body.points[:, 2]
    ear = np.interp(z, [s["eye"][2] - 0.06, s["eye"][2] + 0.05], [0.075, 0.084])
    inside = np.minimum(inside, np.maximum.reduce([ear - x, s["eye"][1] + 0.045 - y, z - s["eye"][2] - 0.012]) - 0.004)
    if not beard:  # a hairline wanders a little, and hair thins towards it
        at = body.points
        inside = inside + 0.0022 * np.sin(at[:, 0] * 410 + 1.3 * np.sin(at[:, 2] * 230)) * np.sin(at[:, 0] * 170 + at[:, 1] * 260 + 0.7) - 0.0015
        inside = inside + 0.0026 * np.sin(at[:, 0] * 95 + 2.1) * np.sin(at[:, 0] * 233 + 0.4 + at[:, 2] * 60)
    else:
        at = body.points
        inside = inside + 0.003 * np.sin(at[:, 0] * 300 + 0.9 * np.sin(at[:, 2] * 260)) * np.sin(at[:, 2] * 210 + at[:, 1] * 190)
    grow = near_head & (inside > -0.030)
    roots = np.clip((inside + 0.001) / 0.018, 0, 1) * near_head
    part = body.keep(np.flatnonzero(grow[body.tris].all(1)))
    inside = inside[part.source]
    normal = normal[part.source]
    part, inside, normal = _finer(part, inside, normal)
    p = part.points
    if beard:
        longest = np.full(len(p), spec["beard"])
    else:
        up = np.clip((p[:, 2] - (s["eye"][2] + 0.01)) / (s["crown"] - s["eye"][2] - 0.02), 0, 1)
        longest = spec["sides"] + (spec["length"] - spec["sides"]) * up ** spec.get("fade", 1.2)
    longest = longest * np.clip((inside + 0.008) / spec.get("edge", 0.044), 0.0, 1) ** 0.85
    # Even the shortest hair stands clear of the skin, or the two fight for the same dots.
    longest = np.where(inside > -0.004, np.maximum(longest, 0.0014 + 0.0012 * np.clip(inside / 0.012, 0, 1)), longest)
    # Strands run away from a whorl, or back to where the hair is tied.
    tie = np.array(spec.get("tie", (0.0, 0.070, 0.055))) + [0, s["middle"][1], s["eye"][2]]
    if beard:
        tie = np.array([0.0, s["front"], s["eye"][2] + 0.05])
    away = p - tie
    far = np.linalg.norm(away, axis=1)
    axis = tie - s["middle"]
    axis /= np.linalg.norm(axis)
    e1 = np.cross(axis, [1.0, 0, 0])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(axis, e1)
    if spec.get("pulled"):  # combed back from the brow before it turns to the tie
        ahead = np.clip((tie[1] - 0.03 - p[:, 1]) / 0.07, 0, 1)[:, None]
        away = away / np.maximum(np.linalg.norm(away, axis=1, keepdims=True), 1e-6) - ahead * np.array([0, 1.6, 0.25])
    flow = away - (away * normal).sum(1, keepdims=True) * normal
    flow /= np.maximum(np.linalg.norm(flow, axis=1, keepdims=True), 1e-6)
    turn = np.arctan2((p - tie) @ e2, (p - tie) @ e1)
    corner = turn[part.tris]
    wide = corner.max(1) - corner.min(1) > math.pi
    corner[wide] = np.where(corner[wide] < 0, corner[wide] + 2 * math.pi, corner[wide])
    flat = np.stack([corner / (2 * math.pi), far[part.tris] * 5], -1)
    # Only the scalp is kept: the page grows the layers from it, each a little further along normal and flow.
    whole = Part(p, part.tris, flat, part.weights)
    whole.normal = normal
    whole.flow = flow * (-1 if spec.get("pulled") else 1)
    whole.marks = np.stack([np.clip(longest / LONGEST, 0, 1), np.clip((inside + 0.008) / (0.036 if beard else 0.046), 0, 1), np.ones(len(p)), np.ones(len(p))], 1)
    whole.roots = roots  # for every point of the body: how thick hair grows there
    whole.cap = Part(p + normal * (longest * 0.55)[:, None], part.tris, flat, part.weights)
    whole.cap.normal = normal
    return whole


def _finer(part, inside, normal):
    """Halve every edge, so the hairline is smooth."""
    edges = np.concatenate([part.tris[:, [0, 1]], part.tris[:, [1, 2]], part.tris[:, [2, 0]]])
    unique, index = np.unique(np.sort(edges, 1), axis=0, return_inverse=True)
    count, n = len(part.points), len(part.tris)
    half = lambda v: np.concatenate([v, (v[unique[:, 0]] + v[unique[:, 1]]) / 2])
    ab, bc, ca = (count + index.reshape(-1)[i * n:(i + 1) * n] for i in range(3))
    a, b, c = part.tris.T
    tris = np.concatenate([np.stack(x, 1) for x in ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca))])
    normal = half(normal)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    return Part(half(part.points), tris, np.zeros((len(tris), 3, 2)), half(part.weights)), half(inside), normal


TAIL_BONES = 5


def tail(asset, spec, skeleton, joints, body):
    """A braid or a ponytail as its own chain of bones from the back of the head."""
    s = skull(joints, body, skeleton)
    p = asset.points
    behind = (p[:, 1] > s["back"] + spec.get("from_back", -0.006)) & (p[:, 2] < s["eye"][2] + spec.get("from_up", 0.05))
    part = asset.keep(np.flatnonzero(behind[asset.tris].all(1)))
    p = part.points
    # Its root sits where the hair is gathered, a little inside the head, so that no bare neck shows above it.
    lift = np.array(spec.get("lift", (0, 0, 0)))
    p += lift
    top, bottom = p[:, 2].max(), p[:, 2].min()
    # The middle line of the tail, in even lengths.
    levels = np.linspace(top - 0.005, bottom + 0.005, 24)
    line = []
    for z in levels:
        near = np.abs(p[:, 2] - z) < (top - bottom) / 24
        line.append(p[near].mean(0) if near.any() else line[-1])
    line = np.array(line)
    line[:, 2] = levels
    line[:, 0] = 0
    length = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    joints_at = np.array([[np.interp(x, length, line[:, i]) for i in range(3)] for x in np.linspace(0, length[-1], TAIL_BONES + 1)])
    where = np.interp(p[:, 2], levels[::-1], length[::-1]) / length[-1] * TAIL_BONES
    first = len(skeleton["names"])
    weights = np.zeros((len(p), first + TAIL_BONES))
    low = np.clip(np.floor(where - 0.5), 0, TAIL_BONES - 1).astype(int)
    share = np.clip(where - 0.5 - low, 0, 1)
    rows = np.arange(len(p))
    weights[rows, first + low] += 1 - share
    weights[rows, first + np.minimum(low + 1, TAIL_BONES - 1)] += share
    part.weights = weights
    part.normal = vertex_normals(p, part.tris)
    head = skeleton["index"]["Head"]
    skeleton["tail"] = joints_at
    for i in range(TAIL_BONES):
        rest = np.eye(4)
        rest[:3, 3] = joints_at[i]
        skeleton["names"].append(f"Tail{i + 1}")
        skeleton["index"][f"Tail{i + 1}"] = first + i
        skeleton["parents"].append(head if i == 0 else first + i - 1)
        skeleton["matrices"] = np.concatenate([skeleton["matrices"], rest[None]])
    return part


def swing(poses, skeleton, seconds, speed, heavy):
    """Let the tail hang, swing and stream from the moving head until one stride is like the next. Returns poses with its bones."""
    at = skeleton["tail"]
    steps, chain = len(poses), len(at)
    head = skeleton["index"]["Head"]
    follow = poses[:, head] @ np.linalg.inv(skeleton["matrices"][head])
    carry = lambda k, p: follow[k % steps][:3, :3] @ p + follow[k % steps][:3, 3]
    lengths = np.linalg.norm(np.diff(at, axis=0), axis=1)
    sub = 8
    dt = seconds / steps / sub
    now = np.array([carry(0, p) for p in at])
    last = now.copy()
    spine = skeleton["index"]["Spine1"]
    out = np.zeros((steps, chain, 3))
    for k in range(steps * 8):
        for j in range(sub):
            mix = j / sub
            root = carry(k, at[0]) * (1 - mix) + carry(k + 1, at[0]) * mix
            stiff = np.array([carry(k, p) for p in at]) * (1 - mix) + np.array([carry(k + 1, p) for p in at]) * mix
            move = (now - last) * math.exp(-dt * 13)
            air = np.array([0.0, -speed, 0.0]) - move / dt  # the runner runs toward +y, so air streams to -y
            push = np.array([0.0, 0.0, -9.81]) + air * np.linalg.norm(air) * 0.05 / heavy
            last = now
            now = now + move + push * dt * dt
            hold = np.array([1.0, 0.45, 0.30, 0.20, 0.14, 0.10])[:chain, None] * (1 - 0.0)
            now = now + (stiff - now) * hold * 0.25
            now[0] = root
            back = poses[k % steps][spine]
            for _ in range(5):
                for i in range(1, chain):
                    step = now[i] - now[i - 1]
                    size = np.linalg.norm(step)
                    now[i] = now[i - 1] + step * lengths[i - 1] / size
                    # Never into the back: stay behind a cylinder round the spine.
                    rel = now[i] - back[:3, 3]
                    flat = np.array([rel[0], rel[1]])
                    reach = np.linalg.norm(flat * [0.8, 1])
                    clear = 0.150
                    if reach < clear and rel[1] < 0.05 and rel[2] < 0.16:
                        now[i][1] -= (clear - reach) * 0.6
        if k >= steps * 7:
            out[(k + 1) % steps] = now
    extra = []
    for k in range(steps):
        frames = []
        sideways = follow[k][:3, 0]
        for i in range(TAIL_BONES):
            rest_dir, now_dir = at[i + 1] - at[i], out[k][i + 1] - out[k][i]
            frames.append(_frame(now_dir, sideways) @ np.linalg.inv(_frame(rest_dir, np.array([1.0, 0, 0]))))
        for i, turn in enumerate(frames):
            m = np.eye(4)
            m[:3, :3], m[:3, 3] = turn, out[k][i]
            frames[i] = m
        extra.append(frames)
    return np.concatenate([poses, np.array(extra)], 1)


def _frame(direction, side):
    d = direction / np.linalg.norm(direction)
    s = side - d * (side @ d)
    s /= np.linalg.norm(s)
    return np.stack([s, d, np.cross(s, d)], 1)
