"""Real running: one stride cut from motion capture, closed into a loop, with both feet held to the ground."""
import math

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HANDS = {"LThumb", "RThumb", "LeftFingerBase", "RightFingerBase", "LeftHandFinger1", "RightHandFinger1", "LeftHandIndex1", "RightHandIndex1"}
WRISTS = {"LeftHand", "RightHand"}  # the capture bends them in ways no runner does: they go on from the forearm
TURNED = {
    "Hips", "LHipJoint", "RHipJoint", "LowerBack", "Spine", "Spine1", "LeftShoulder", "RightShoulder", "Neck", "Neck1", "Head",
    "LeftToeBase", "RightToeBase", "LeftFoot", "RightFoot",
}
CAPTURE_FPS = 120
SHOULDERS_DOWN = 10  # degrees


def read_take(path):
    """Every frame of a take as world turns and places, and its rest pose."""
    before = set(bpy.data.objects)
    bpy.ops.import_anim.bvh(
        filepath=path, axis_forward="-Z", axis_up="Y", use_fps_scale=False, rotate_mode="QUATERNION",
        update_scene_fps=False, update_scene_duration=False)
    source = (set(bpy.data.objects) - before).pop()
    first, last = (int(x) for x in source.animation_data.action.frame_range)
    turn = source.matrix_world.to_quaternion()
    rest = {b.name: (turn @ b.matrix_local.to_quaternion(), (turn @ (b.tail_local - b.head_local)).normalized()) for b in source.data.bones}
    frames = []
    for frame in range(first + 1, last + 1):
        bpy.context.scene.frame_set(frame)
        world = source.matrix_world
        frames.append({p.name: ((world @ p.matrix).to_quaternion(), world @ p.head) for p in source.pose.bones})
    bpy.data.objects.remove(source)
    return frames, rest


def best_stride(frames):
    """First frame and length of the stride that repeats best: both steps, 0.5 to 0.92 seconds."""
    names = [n for n in frames[0] if n not in HANDS]
    aim = np.array([[c for n in names for c in (f[n][0].to_matrix() @ Vector((0, 1, 0)))] for f in frames])
    best = None
    for start in range(len(frames) - 60):
        for length in range(60, 110):
            if start + length + 1 >= len(frames):
                break
            end = start + length
            error = np.abs(aim[start] - aim[end]).mean() + 6 * np.abs((aim[start + 1] - aim[start]) - (aim[end + 1] - aim[end])).mean()
            if best is None or error < best[0]:
                best = (error, start, length)
    return best[1], best[2]


def read_stride(path, steps):
    """One stride in `steps` even steps, running toward +y, with the drift between its ends taken out."""
    frames, rest = read_take(path)
    start, length = best_stride(frames)
    hips = [frames[start + k]["Hips"][1] for k in range(length + 1)]
    travel = hips[-1] - hips[0]
    rise = travel.z
    travel.z = 0
    heading = Quaternion((0, 0, 1), math.atan2(travel.x, travel.y))
    knee, hip, ankle = (frames[start][n][1] for n in ("LeftLeg", "LeftUpLeg", "LeftFoot"))
    leg = (knee - ankle).length + (hip - knee).length
    out = []
    for k in range(steps):
        t = k / steps * length
        whole, part = int(t), t - int(t)
        a, b = frames[start + whole], frames[start + whole + 1]
        pose = {}
        for name in frames[0]:
            drift = (frames[start][name][0] @ frames[start + length][name][0].inverted()).slerp(Quaternion(), 1 - k / steps)
            pose[name] = heading @ drift @ a[name][0].slerp(b[name][0], part)
        place = heading @ (a["Hips"][1].lerp(b["Hips"][1], part) - hips[0] - travel * (k / steps))
        place.z = a["Hips"][1].z * (1 - part) + b["Hips"][1].z * part - rise * k / steps
        out.append((pose, place))
    return dict(frames=out, rest=rest, leg=leg, seconds=length / CAPTURE_FPS, speed=travel.length / leg / (length / CAPTURE_FPS))


def retarget(rig, stride, skeleton):
    """The stride on this runner's own bones: [step, bone, 4, 4] in armature space."""
    bones = rig.data.bones
    head = lambda n: bones[n].head_local
    leg = (head("LeftUpLeg") - head("LeftLeg")).length + (head("LeftLeg") - head("LeftFoot")).length
    scale = leg / stride["leg"]
    poses = []
    for turns, place in stride["frames"]:
        done = {}
        for name, parent in zip(skeleton["names"], skeleton["parents"]):
            if name not in bones:  # fingers and eyes: alive() moves them later
                over = skeleton["names"][parent]
                done[name] = done[over] @ Matrix(np.linalg.inv(skeleton["matrices"][parent]) @ skeleton["matrices"][skeleton["index"][name]])
                continue
            bone = bones[name]
            at = Vector(place) * scale if parent < 0 else done[skeleton["names"][parent]] @ (bone.parent.matrix_local.inverted() @ bone.head_local)
            own = bone.matrix_local.to_quaternion()
            if name in turns and name not in HANDS | WRISTS:
                along = (bone.tail_local - bone.head_local).normalized()
                captured, captured_along = stride["rest"][name]
                turn = turns[name] @ captured.inverted()
                aim = turn @ own if name in TURNED else turn @ along.rotation_difference(captured_along) @ own
                if name in ("LeftShoulder", "RightShoulder"):  # a runner's shoulders hang; the capture's markers sit high
                    aim = Quaternion((0, 1, 0), math.radians(-SHOULDERS_DOWN if name[0] == "L" else SHOULDERS_DOWN)) @ aim
                if name.endswith("ForeArm"):
                    aim = bent(bones, done, name, aim, own, along)
                    aim = thumbs_up(bones, name, aim, own, along)
                done[name] = Matrix.Translation(at) @ aim.to_matrix().to_4x4()
            else:
                follow = done[skeleton["names"][parent]] @ bone.parent.matrix_local.inverted() @ bone.matrix_local
                aim = follow.to_quaternion()
                if name in WRISTS:
                    aim = thumbs_up(bones, name, aim, bone.matrix_local.to_quaternion(), (bone.tail_local - bone.head_local).normalized())
                done[name] = Matrix.Translation(at) @ aim.to_matrix().to_4x4()
        poses.append([np.array(done[n]) for n in skeleton["names"]])
    return np.array(poses), stride["speed"] * leg


def bent(bones, done, name, aim, own, along):
    """Keep the elbow bent as a runner does. The capture lets some arms hang almost straight."""
    upper = bones[name.replace("ForeArm", "Arm")]
    over = ((done[upper.name].to_quaternion() @ upper.matrix_local.to_quaternion().inverted()) @ (upper.tail_local - upper.head_local)).normalized()
    fore = ((aim @ own.inverted()) @ along).normalized()
    angle = math.degrees(over.angle(fore))
    if angle >= 82:
        return aim
    axis = over.cross(fore)
    return Quaternion(axis.normalized(), math.radians((82 - angle) * 0.5)) @ aim


def thumbs_up(bones, name, aim, own, along):
    """Turn a forearm or hand about its own length, so the thumb points up and a little in."""
    side = name[0]
    wrist, thumb = bones["LeftHand" if side == "L" else "RightHand"], bones[side + "Thumb"]
    axis = (aim @ own.inverted()) @ along
    now = (aim @ own.inverted()) @ (thumb.tail_local - wrist.head_local).normalized()
    now = (now - axis * now.dot(axis)).normalized()
    want = Vector((0.45 if side == "L" else -0.45, 0.15, 1))
    want = (want - axis * want.dot(axis)).normalized()
    angle = math.atan2(axis.dot(now.cross(want)), now.dot(want))
    return Quaternion(axis, angle * (0.5 if "Fore" in name else 1)) @ aim


def _smooth_loop(values, width):
    """A moving average over a stride that has no start and no end."""
    kernel = np.hanning(width + 2)[1:-1]
    kernel /= kernel.sum()
    half = width // 2
    padded = np.concatenate([values[-half:], values, values[:half]])
    return np.stack([np.convolve(padded[:, i], kernel, "valid") for i in range(values.shape[1])], 1)


def ground_feet(poses, skeleton, soles, speed, seconds):
    """Hold each landed foot still on a path that moves back at one even speed, and lift it out of the ground elsewhere.

    `soles` gives for each side the rest points of the shoe and the bone each follows. Returns the poses, the speed at which
    nothing slides, and how far a foot still moves while it is down.
    """
    index, inverse = skeleton["index"], np.linalg.inv(skeleton["matrices"])
    steps = len(poses)
    poses = poses.copy()

    def sole(side, k):
        points, weights = soles[side]
        move = np.einsum("vb,bij->vij", weights, poses[k] @ inverse)
        return np.einsum("vij,vj->vi", move[:, :3, :3], points) + move[:, :3, 3]

    low = {s: np.array([sole(s, k)[:, 2].min() for k in range(steps)]) for s in ("Left", "Right")}
    floor = np.percentile(np.concatenate([low["Left"], low["Right"]]), 6)
    poses[:, :, 2, 3] -= floor
    track = {}
    for s in ("Left", "Right"):
        low[s] = low[s] - floor
        # The ball of the foot is down longest, so it is the point that must not slide.
        track[s] = poses[:, index[s + "ToeBase"], :3, 3].copy()
    dt = seconds / steps
    down, pace = {}, []
    for s in ("Left", "Right"):
        back = -(np.roll(track[s][:, 1], -1) - np.roll(track[s][:, 1], 1)) / (2 * dt)
        landed = (low[s] < 0.03) & (back > 0.55 * speed)
        runs, best = np.concatenate([landed, landed]), (0, 0)
        start = None
        for i, v in enumerate(runs):
            if v and start is None:
                start = i
            if not v and start is not None:
                best = max(best, (i - start, start))
                start = None
        count, first = best
        down[s] = [(first + i) % steps for i in range(min(count, steps // 2))]
        pace += list(back[down[s]])
    even = float(np.median(pace))
    slips = []
    for s in ("Left", "Right"):
        fix = np.zeros((steps, 3))
        weight = np.zeros(steps)
        inside = down[s]
        middle = inside[len(inside) // 2]
        unwrapped = np.array([i - len(inside) // 2 for i in range(len(inside))])
        anchor = track[s][middle]
        for order, k in zip(unwrapped, inside):
            fix[k] = [anchor[0] - track[s][k][0], anchor[1] - even * dt * order - track[s][k][1], -low[s][k]]
            weight[k] = 1
        # Ease the correction in before the landing and out after the push.
        filled, reach = fix.copy(), 6
        for side, step in ((inside[0], -1), (inside[-1], 1)):
            for i in range(1, reach):
                k = (side + step * i) % steps
                if weight[k] == 0:
                    ease = 0.5 + 0.5 * math.cos(math.pi * i / reach)
                    filled[k] = fix[side] * ease
        for k in range(steps):
            if weight[k] == 0:
                filled[k, 2] = max(filled[k, 2], 0.012 - low[s][k]) if low[s][k] < 0.012 else filled[k, 2]
        smooth = _smooth_loop(filled, 3)
        for k in inside[1:-1]:
            smooth[k] = filled[k]
        for k in range(steps):
            _move_foot(poses[k], index, s, smooth[k])
        moved = poses[:, index[s + "ToeBase"], :3, 3]
        ideal = np.array([moved[middle][1] - even * dt * o for o in unwrapped[1:-1]])
        slips.append(np.abs(moved[inside[1:-1], 1] - ideal).max())
    clear = min(sole(s, k)[:, 2].min() for s in ("Left", "Right") for k in range(steps))
    return poses, even, dict(slip=float(max(slips)), lowest=float(clear), contact=[len(down["Left"]) / steps, len(down["Right"]) / steps])


def _rotation_between(a, b):
    return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())


def _move_foot(pose, index, side, by):
    """Move an ankle by bending hip and knee, keeping the foot's own direction and the way the knee points."""
    hip, knee, foot, toe = (index[side + n] for n in ("UpLeg", "Leg", "Foot", "ToeBase"))
    h, k, a = pose[hip][:3, 3].copy(), pose[knee][:3, 3].copy(), pose[foot][:3, 3].copy()
    goal = a + by
    upper, lower = np.linalg.norm(k - h), np.linalg.norm(a - k)
    line = goal - h
    reach = np.linalg.norm(line)
    most = (upper + lower) * 0.9985
    if reach > most:
        goal = h + line / reach * most
        line, reach = goal - h, most
    direction = line / reach
    bend = k - h - direction * np.dot(k - h, direction)
    bend /= max(np.linalg.norm(bend), 1e-9)
    along = (upper ** 2 - lower ** 2 + reach ** 2) / (2 * reach)
    out = math.sqrt(max(upper ** 2 - along ** 2, 0))
    new_knee = h + direction * along + bend * out
    pose[hip][:3, :3] = _rotation_between(k - h, new_knee - h) @ pose[hip][:3, :3]
    pose[knee][:3, :3] = _rotation_between(a - k, goal - new_knee) @ pose[knee][:3, :3]
    pose[knee][:3, 3] = new_knee
    shift = goal - a
    pose[foot][:3, 3] += shift
    pose[toe][:3, 3] += shift


def steady_head(poses, skeleton, keep=0.35):
    """A runner's eyes stay on the path: take most of the nod and turn out of the head, and keep a little."""
    index = skeleton["index"]
    for name, share in (("Neck", 0.5), ("Neck1", 0.75), ("Head", 1.0)):
        b = index[name]
        quats = [Matrix([list(r) for r in poses[k, b, :3, :3]]).to_quaternion() for k in range(len(poses))]
        for q in quats[1:]:
            if q.dot(quats[0]) < 0:
                q.negate()
        mean = Quaternion(np.mean([list(q) for q in quats], 0)).normalized()
        for k, q in enumerate(quats):
            poses[k, b, :3, :3] = np.array(q.slerp(mean, (1 - keep) * share).to_matrix())
    _rebuild(poses, skeleton, ("Neck1", "Head"))
    return poses


def _rebuild(poses, skeleton, names):
    """Put the named bones back on the ends of their parents after the parents have turned."""
    index, rest = skeleton["index"], skeleton["matrices"]
    for name in names:
        b = index[name]
        p = skeleton["parents"][b]
        offset = np.linalg.inv(rest[p]) @ rest[b][:, 3]
        poses[:, b, :3, 3] = (poses[:, p] @ offset)[:, :3]


def _turned(axis, angle, about):
    """A turn about a line through a point, in rest space."""
    m = np.eye(4)
    m[:3, :3] = np.array(Quaternion(Vector(axis), angle).to_matrix())
    m[:3, 3] = about - m[:3, :3] @ about
    return m


def alive(poses, skeleton, seed, loose=1.0):
    """Hands that answer the arms: the wrist gives, and each finger opens and closes a little later than the one before it.

    The eyes only follow the head here. The page turns them, so that they look about at other times than the feet fall.
    """
    index, rest, parents = skeleton["index"], skeleton["matrices"], skeleton["parents"]
    inverse = np.linalg.inv(rest)
    steps = len(poses)
    poses = poses.copy()
    rng = np.random.default_rng(seed * 7 + 3)
    for side, sign in (("Left", 1), ("Right", -1)):
        hand, fore = index[side + "Hand"], index[side + "ForeArm"]
        across = skeleton["across"][side]
        # The hand lags behind the swing of its own arm: what bends the wrist is how fast the forearm turns.
        ahead = poses[:, hand, 1, 3] - poses[:, index["Spine1"], 1, 3]
        ahead = (ahead - ahead.mean()) / max(np.abs(ahead - ahead.mean()).max(), 1e-6)
        speed = np.roll(ahead, -1) - np.roll(ahead, 1)
        speed = _smooth_loop((speed / max(np.abs(speed).max(), 1e-6))[:, None], 5)[:, 0]
        along = rest[index[side + "FingerBase"]][:3, 3] - rest[hand][:3, 3]
        along /= np.linalg.norm(along)
        palm = np.cross(along, across)
        wrist = rest[hand][:3, 3]
        kept = {b: inverse[hand] @ rest[b] for b in range(len(rest)) if _below(parents, b, hand)}
        start = poses[:, hand].copy()
        flexes = np.radians(loose * (9 + 3 * rng.random())) * sign
        wags = np.radians(loose * (3 + 3 * rng.random()))
        lag = rng.random(4) * 2
        reach = np.radians(loose * np.array([11, 13, 15, 17]) * (0.8 + 0.5 * rng.random(4))) * sign
        for k in range(steps):
            turn = _turned(across, -flexes * speed[k], wrist) @ _turned(palm, wags * ahead[k], wrist)
            poses[k, hand] = start[k] @ inverse[hand] @ turn @ rest[hand]
            for b, own in kept.items():
                poses[k, b] = poses[k, hand] @ own
            follow = poses[k, hand] @ inverse[hand]
            thumb = index[side[0] + "Thumb"]
            poses[k, thumb] = follow @ _turned(across, np.radians(4 * loose) * sign * speed[(k - 2) % steps], rest[thumb][:3, 3]) @ rest[thumb]
            for n, finger in enumerate(("Index", "Middle", "Ring", "Little")):
                a, b = index[f"{side}{finger}A"], index[f"{side}{finger}B"]
                when = (k - 1 - n - int(lag[n])) % steps
                bend = reach[n] * (0.55 * ahead[when] - 0.45 * speed[when])
                first = follow @ _turned(across, bend, rest[a][:3, 3])
                poses[k, a] = first @ rest[a]
                poses[k, b] = first @ _turned(across, bend * 0.7, rest[b][:3, 3]) @ rest[b]
    for eye in ("LeftEye", "RightEye"):
        poses[:, index[eye]] = poses[:, index["Head"]] @ inverse[index["Head"]] @ rest[index[eye]]
    return poses


def _below(parents, bone, over):
    while bone >= 0:
        bone = parents[bone]
        if bone == over:
            return True
    return False
