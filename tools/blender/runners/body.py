"""The human under the kit: one continuous MPFB body (CC0), shaped per runner, with a face that breathes."""
import gzip
import math
import os

import bpy
import numpy as np
from mathutils import Quaternion

import face

LOOK = os.environ["TELO_LOOK"].rstrip("/") + "/"
ASSETS = LOOK + "dl/sys/"
bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.mpfb")
from bl_ext.blender_org.mpfb.services.humanservice import HumanService  # noqa: E402
from bl_ext.blender_org.mpfb.services.targetservice import TargetService  # noqa: E402

TARGETS = os.path.join(os.path.dirname(TargetService.target_full_path("nose-hump-incr")), "..")

# A runner at work: lips parted, eyes a little narrowed against the light, brows down, no stare.
EFFORT = {
    "mouth-open": 0.03, "mouth-parling": 0.14, "mouth-retraction": 0.18, "eye-left-slit": 0.12, "eye-right-slit": 0.12,
    "eyebrows-left-down": 0.10, "eyebrows-right-down": 0.10, "nose-left-dilatation": 0.35, "nose-right-dilatation": 0.35,
}
RIG_GROUPS = (
    "finger", "wrist", "metacarpal", "upperarm", "lowerarm", "spine", "upperleg", "lowerleg", "foot", "toe", "head", "neck",
    "clavicle", "shoulder", "pelvis", "root", "jaw", "eye", "orbi", "oculi", "levator", "oris", "risorius", "special",
    "temporalis", "tongue", "breast",
)


#: What a face does while it runs, as shapes that the page mixes: MakeHuman's own units, then the scans' expressions.
ALIVE = {
    "blink": ({"eye-left-closure": 0.86, "eye-right-closure": 0.86}, {"browDown": 0.12}),
    "breathe": ({"mouth-open": 0.06, "mouth-parling": 0.13, "nose-left-dilatation": 0.5, "nose-right-dilatation": 0.5}, {"noseSneer": 0.12}),
    "effort": ({"mouth-retraction": 0.25}, {"browDown": 0.4, "cheekSquint": 0.9, "eyeSquint": 0.55, "noseSneer": 0.35, "mouthStretch": 0.3}),
}
#: The four fingers of a hand, as the bones of the running rig call them, with their number in MakeHuman's own rig.
FINGERS = {"Index": 2, "Middle": 3, "Ring": 4, "Little": 5}
SIDES = {"Left": "L", "Right": "R"}


def _quads(human):
    return np.array([tuple(p.vertices) + ((p.vertices[0],) if len(p.vertices) == 3 else ()) for p in human.data.polygons])


def _shape(human, name, change, value=1.0):
    """One more shape of the body, as a movement of each point."""
    key = human.shape_key_add(name=name, from_mix=False)
    basis = np.empty(len(human.data.vertices) * 3)
    human.data.shape_keys.key_blocks[0].data.foreach_get("co", basis)
    key.data.foreach_set("co", basis + np.asarray(change, float).reshape(-1))
    key.value = value
    return key


def scan_face(human, look):
    """Give the head the face of a real-looking person, drawn from light-stage scans by this runner's own number."""
    mix, _ = _mixed(human)
    group = human.vertex_groups["body"].index
    body = np.array([any(g.group == group for g in v.groups) for v in human.data.vertices])
    helpers = {"lashes": "eyelashes", "left eye": "l-eye", "right eye": "r-eye", "mouth": ("teeth", "tongue", "joint-mouth")}
    for name, parts in helpers.items():
        parts = (parts,) if isinstance(parts, str) else parts
        numbers = {g.index for g in human.vertex_groups if g.name.startswith(("helper-", "joint-")) and (g.name.endswith(parts) or "eyelashes" in parts and "eyelashes" in g.name)}
        helpers[name] = np.array([v.index for v in human.data.vertices if any(g.group in numbers for g in v.groups)])
    print("helpers", {k: len(v) for k, v in helpers.items()})
    scan = face.Scan(mix, _quads(human), body, helpers)
    _shape(human, "scan", scan.person(look["scan"], look.get("scan_spread", 1.0), look.get("scan_mean", 0.6)))
    print("scan", scan.report)
    return scan


def load_targets(human, detail):
    """Shape the face and body with MakeHuman's own targets. Names may start with `both:` for left and right."""
    for name, weight in detail.items():
        for target in [f"{side}-{name[5:]}" for side in "lr"] if name.startswith("both:") else [name]:
            path = TargetService.target_full_path(target)
            if not path:
                raise SystemExit(f"No MakeHuman target called {target}")
            TargetService.load_target(human, path, weight=weight, name=target)


def load_effort(human, ancestry, effort, strain):
    """Set the face to work."""
    for name, weight in EFFORT.items():
        path = f"{TARGETS}/expression/units/{ancestry}/{name}.target.gz"
        # Some breathe through the mouth, others keep it shut.
        share = effort[1] if name.startswith("mouth-") else effort[0]
        TargetService.load_target(human, path, weight=weight * share, name=name)
    for name, weight in strain.items():  # and each face works in its own way
        TargetService.load_target(human, f"{TARGETS}/expression/units/{ancestry}/{name}.target.gz", weight=weight, name=f"own-{name}")


def _lay_thumb(rig, side, across):
    """Bend the thumb until its tip lies on the curled index finger. Turns are tried a little at a time, from large to small."""
    bones = [rig.pose.bones[f"finger1-{k}.{side}"] for k in (1, 2, 3)]
    index = rig.pose.bones[f"finger2-2.{side}"]
    target = index.head.lerp(index.tail, 0.45) - across * 0.016
    for b in bones:
        b.rotation_mode = "XYZ"
    most = [(0.75, 0.5, 0.75), (0.85, 0.1, 0.25), (1.0, 0.05, 0.15)]
    turns = [0.0] * 9

    def miss(values):
        for k, b in enumerate(bones):
            b.rotation_euler = values[k * 3:k * 3 + 3]
        bpy.context.view_layer.update()
        # A short way round is a natural one.
        return (bones[2].tail - target).length + 0.004 * sum(v * v for v in values)

    best, step = miss(turns), 0.4
    while step > 0.02:
        better = False
        for i in range(9):
            limit = most[i // 3][i % 3]
            for way in (step, -step):
                tried = list(turns)
                tried[i] = max(-limit, min(limit, tried[i] + way))
                value = miss(tried)
                if value < best - 1e-6:
                    best, turns, better = value, tried, True
        if not better:
            step /= 2
    miss(turns)
    print("thumb", side, "misses by %.1f mm" % ((bones[2].tail - target).length * 1000), [round(math.degrees(v)) for v in turns])


#: How runners hold their hands: bends of the three joints of each finger in degrees, from the index to the little finger.
GRIPS = {
    "loose": ((50, 62, 30), (58, 70, 34), (64, 76, 38), (68, 78, 40)),
    "cupped": ((30, 42, 20), (38, 48, 24), (46, 54, 28), (52, 60, 30)),
    "open": ((22, 32, 16), (30, 40, 20), (38, 46, 24), (44, 54, 28)),
    "pointed": ((22, 34, 16), (52, 64, 30), (62, 74, 36), (66, 78, 40)),
    "closed": ((66, 84, 40), (70, 88, 44), (74, 90, 46), (76, 90, 46)),
}


def curl_fingers(human, grip=("loose", "loose")):
    """Curl the fingers as this runner holds them, the left hand not like the right, before anything is fitted.

    Returns where each finger bends, for bones of its own.
    """
    rig = HumanService.add_builtin_rig(human, "default")
    bpy.context.view_layer.update()
    mask = next(m for m in human.modifiers if m.type == "MASK")
    mask.show_viewport = False

    def shape():
        graph = bpy.context.evaluated_depsgraph_get()
        graph.update()
        return [v.co.copy() for v in human.evaluated_get(graph).data.vertices]

    before = shape()
    hinges = {}
    for side in "LR":
        bones = rig.data.bones
        first, last = bones[f"finger2-1.{side}"].head_local, bones[f"finger5-1.{side}"].head_local
        across = (last - first).normalized()
        along = (first - bones[f"wrist.{side}"].head_local).normalized()
        for finger, bends in enumerate(GRIPS[grip[0 if side == "L" else 1]], 2):
            for joint, bend in enumerate(bends):
                pose = rig.pose.bones[f"finger{finger}-{joint + 1}.{side}"]
                axis = across if finger > 1 else (across + along * 0.9).normalized()
                pose.rotation_mode = "QUATERNION"
                turn = math.radians(bend) * (1 if side == "L" else -1)
                pose.rotation_quaternion = Quaternion(pose.bone.matrix_local.to_3x3().inverted() @ axis, turn)
        bpy.context.view_layer.update()
        _lay_thumb(rig, side, across)
        whole = "Left" if side == "L" else "Right"
        for finger, number in FINGERS.items():
            hinges[f"{whole}{finger}A"] = np.array(rig.pose.bones[f"finger{number}-1.{side}"].head)
            hinges[f"{whole}{finger}B"] = np.array(rig.pose.bones[f"finger{number}-2.{side}"].head)
        hinges[f"{whole}Across"] = np.array(across)
    bpy.context.view_layer.update()
    after = shape()
    mask.show_viewport = True
    for modifier in [m for m in human.modifiers if m.type == "ARMATURE"]:
        human.modifiers.remove(modifier)
    human.parent = None
    bpy.data.objects.remove(rig)
    # Each finger keeps its weights under a name of its own: the running rig moves all four as one.
    shares = {f"finger{n}-{k}.{s}": f"{whole}{finger}{'A' if k == 1 else 'B'}" for finger, n in FINGERS.items() for whole, s in SIDES.items() for k in (1, 2, 3)}
    numbers = {g.index: shares[g.name] for g in human.vertex_groups if g.name in shares}
    moved = [(v.index, numbers[g.group], g.weight) for v in human.data.vertices for g in v.groups if g.group in numbers and g.weight > 1e-4]
    for group in [g for g in human.vertex_groups if g.name.startswith(RIG_GROUPS)]:
        human.vertex_groups.remove(group)
    for name in sorted(set(shares.values())):
        human.vertex_groups.new(name=name)
    for at, name, weight in moved:
        human.vertex_groups[name].add([at], weight, "ADD")
    key = human.shape_key_add(name="fist", from_mix=False)
    key.value = 1
    for i, (a, b) in enumerate(zip(before, after)):
        key.data[i].co = key.data[i].co + (b - a)
    return hinges


class Part:
    """A mesh as arrays: positions, faces as triangles, a UV for each corner, and weights to the bones."""

    def __init__(self, points, tris, uvs, weights):
        self.points = np.asarray(points, float)
        self.tris = np.asarray(tris, int).reshape(-1, 3)
        self.uvs = np.asarray(uvs, float).reshape(-1, 3, 2)
        self.weights = np.asarray(weights, float)

    def keep(self, faces):
        """Only these faces, with the points they use."""
        used, inverse = np.unique(self.tris[faces], return_inverse=True)
        part = Part(self.points[used], inverse.reshape(-1, 3), self.uvs[faces], self.weights[used])
        part.source = used
        return part

    def normals(self, points=None):
        return vertex_normals(self.points if points is None else points, self.tris)


def vertex_normals(points, tris):
    """Smooth normals, weighted by face area. Points that share a place share a normal."""
    a, b, c = (points[tris[:, i]] for i in range(3))
    face = np.cross(b - a, c - a)
    total = np.zeros_like(points)
    for i in range(3):
        np.add.at(total, tris[:, i], face)
    return total / np.maximum(np.linalg.norm(total, axis=1, keepdims=True), 1e-12)


def _mixed(human):
    """Where every point stands with all the shapes applied, and where it stood before."""
    keys = human.data.shape_keys.key_blocks
    size = len(human.data.vertices) * 3
    basis = np.empty(size)
    keys[0].data.foreach_get("co", basis)
    mix = basis.copy()
    for block in keys[1:]:
        shape = np.empty(size)
        block.data.foreach_get("co", shape)
        mix += block.value * (shape - basis)
    return mix.reshape(-1, 3), basis.reshape(-1, 3)


def calm_chest(human, reach=0.065, rounds=150):
    """Runners wear a sports bra or a lined top: the cloth must lie on a smooth chest."""
    mix, basis = _mixed(human)
    group = human.vertex_groups["body"].index
    body = np.array([any(g.group == group for g in v.groups) for v in human.data.vertices])
    tall = mix[body, 2].max()
    edges = np.array([e.vertices for e in human.data.edges])
    degree = np.maximum(np.bincount(edges.reshape(-1), minlength=len(mix)), 1)[:, None]
    soft = np.zeros(len(mix))
    for side in (-1, 1):
        chest = body & (mix[:, 0] * side > 0.045) & (mix[:, 0] * side < 0.16) & (mix[:, 2] > 0.66 * tall) & (mix[:, 2] < 0.80 * tall)
        tip = np.flatnonzero(chest)[np.argmin(mix[chest, 1])]
        away = np.linalg.norm(mix - mix[tip], axis=1) / reach
        soft = np.maximum(soft, np.clip(1.25 - away, 0, 1) * body)
    now = mix.copy()
    for _ in range(rounds):
        total = np.zeros_like(now)
        np.add.at(total, edges[:, 0], now[edges[:, 1]])
        np.add.at(total, edges[:, 1], now[edges[:, 0]])
        now += (total / degree - now) * soft[:, None] * 0.5
    key = human.shape_key_add(name="calm chest", from_mix=False)
    key.data.foreach_set("co", (basis + now - mix).reshape(-1))
    key.value = 1.0


def evaluated(obj, bones, modifiers=("MASK",), levels=0):
    """An object as a Part in the rest pose, with only the named kinds of modifier applied."""
    seen = {m: (m.show_viewport, getattr(m, "levels", None)) for m in obj.modifiers}
    for m in obj.modifiers:
        m.show_viewport = m.type in modifiers
        if m.type == "SUBSURF":
            m.show_viewport = levels > 0
            m.levels = levels
    graph = bpy.context.evaluated_depsgraph_get()
    graph.update()
    mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(graph), preserve_all_data_layers=True, depsgraph=graph)
    for m, (shown, level) in seen.items():
        m.show_viewport = shown
        if level is not None:
            m.levels = level
    mesh.calc_loop_triangles()
    count = len(mesh.vertices)
    points = np.empty(count * 3)
    mesh.vertices.foreach_get("co", points)
    points = points.reshape(-1, 3)
    world = np.array(obj.matrix_world)
    points = points @ world[:3, :3].T + world[:3, 3]
    tris = np.empty(len(mesh.loop_triangles) * 3, int)
    mesh.loop_triangles.foreach_get("vertices", tris)
    loops = np.empty(len(tris), int)
    mesh.loop_triangles.foreach_get("loops", loops)
    layer = np.empty(len(mesh.loops) * 2)
    mesh.uv_layers[0].data.foreach_get("uv", layer)
    names = [g.name for g in obj.vertex_groups]
    index = {b: i for i, b in enumerate(bones)}
    weights = np.zeros((count, len(bones)))
    for v in mesh.vertices:
        for g in v.groups:
            bone = index.get(names[g.group]) if g.group < len(names) else None
            if bone is not None:
                weights[v.index, bone] = g.weight
    part = Part(points, tris, layer.reshape(-1, 2)[loops], weights)
    bpy.data.meshes.remove(mesh)
    return part


def build(look):
    """The body, eyes, brows and lashes of one runner, and the skeleton they follow."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    race = look["race"]
    human = HumanService.create_human(macro_detail_dict=dict(
        gender=look["gender"], age=look.get("age", 0.45), muscle=look["muscle"], weight=look["weight"], proportions=0.85,
        height=look["height"], cupsize=look.get("cupsize", 0.35), firmness=0.8,
        race=dict(asian=race[0], caucasian=race[1], african=race[2])))
    ancestry = ("asian", "caucasian", "african")[int(np.argmax(race))]
    load_targets(human, look.get("face", {}))
    scan = scan_face(human, look)
    load_effort(human, ancestry, look.get("effort", (1.0, 1.0)), look.get("strain", {}))
    hinges = curl_fingers(human, look.get("grip", ("loose", "loose")))
    calm_chest(human)
    rig = HumanService.add_builtin_rig(human, "cmu_mb")
    bones = [b.name for b in rig.data.bones] + [n for n in hinges if n[-1] in "AB"] + ["LeftEye", "RightEye"]
    add = lambda path, kind: HumanService.add_mhclo_asset(path, human, asset_type=kind, subdiv_levels=0, material_type="MAKESKIN")
    eyes = add(ASSETS + "eyes/high-poly/high-poly.mhclo", "Eyes")
    brows = add(ASSETS + f"eyebrows/{look['brow']}/{look['brow']}.mhclo", "Eyebrows")
    lashes = add(ASSETS + "eyelashes/eyelashes01/eyelashes01.mhclo", "Eyelashes")
    teeth = add(ASSETS + "teeth/teeth_base/teeth_base.mhclo", "Teeth")
    parts = {
        "skin": evaluated(human, bones), "eyes": evaluated(eyes, bones), "brows": evaluated(brows, bones),
        "lashes": evaluated(lashes, bones), "teeth": evaluated(teeth, bones),
    }
    _own_fingers(parts["skin"], bones)
    round_eyes(parts["eyes"].points)
    clear_lids(parts["skin"].points, parts["eyes"].points)
    for side, sign in (("Left", 1), ("Right", -1)):
        mine = parts["eyes"].points[:, 0] * sign > 0
        parts["eyes"].weights[mine] = 0
        parts["eyes"].weights[mine, bones.index(side + "Eye")] = 1
        hinges[side + "Eye"] = ball(parts["eyes"].points[mine])[0]
    _alive(human, ancestry, scan, {
        "skin": (human, None), "brows": (brows, ASSETS + f"eyebrows/{look['brow']}/{look['brow']}.mhclo"),
        "lashes": (lashes, ASSETS + "eyelashes/eyelashes01/eyelashes01.mhclo"), "teeth": (teeth, ASSETS + "teeth/teeth_base/teeth_base.mhclo")}, parts, bones)
    # The clear front of the eye is painted from an empty corner of the picture; the page makes the eye wet by itself.
    middle = parts["eyes"].uvs.mean(1)
    parts["eyes"] = parts["eyes"].keep(np.flatnonzero(~((middle[:, 0] > 0.86) & ((middle[:, 1] < 0.14) | (middle[:, 1] > 0.86)))))
    if look["hair"].get("tail"):
        asset = look["hair"]["tail"]["asset"]
        parts["tail"] = evaluated(add(ASSETS + f"hair/{asset}/{asset}.mhclo", "Hair"), bones)
    joints = {}
    mix, _ = _mixed(human)
    for name in ("joint-l-eye", "joint-head", "joint-head-2", "joint-jaw", "joint-mouth"):
        group = human.vertex_groups[name].index
        inside = [v.index for v in human.data.vertices if any(g.group == group for g in v.groups)]
        joints[name] = mix[inside].mean(0)
    lips = np.zeros(len(mix))
    for lip in ("upper", "lower"):
        with gzip.open(f"{TARGETS}/mouth/mouth-{lip}lip-volume-incr.target.gz", "rt") as f:
            rows = np.array([line.split() for line in f if line[:1].isdigit()], float)
        size = np.linalg.norm(rows[:, 1:], axis=1)
        at = rows[:, 0].astype(int)
        lips[at] = np.maximum(lips[at], size / size.max())
    parts["skin"].lips = np.clip((lips[: len(parts["skin"].points)] - 0.12) / 0.3, 0, 1)
    lip = parts["skin"].points[parts["skin"].lips > 0.8]
    joints["lips"] = np.array([0, parts["teeth"].points[:, 1].min(), (lip[:, 2].min() + lip[:, 2].max()) / 2])
    return human, rig, parts, joints, hinges


def ball(points):
    """The middle and the size of the ball that an eye's points lie on."""
    x = np.linalg.lstsq(np.concatenate([2 * points, np.ones((len(points), 1))], 1), (points ** 2).sum(1), rcond=None)[0]
    return x[:3], math.sqrt(x[3] + x[:3] @ x[:3])


def round_eyes(points):
    """An eye that turns must be round: its back and its sides come in until only the clear front stands out of the ball."""
    for sign in (1, -1):
        mine = points[:, 0] * sign > 0
        middle, size = ball(points[mine])
        away = points[mine] - middle
        far = np.linalg.norm(away, axis=1)
        front = np.clip((-away[:, 1] / far - 0.80) / 0.12, 0, 1)
        points[mine] = middle + away * (np.minimum(far, size * (0.95 + 0.05 * front)) / far)[:, None]


def clear_lids(points, eyes, gap=0.0007):
    """Lids lie on the eye, never in it: what the scans push into the ball comes out again."""
    for sign in (1, -1):
        middle, size = ball(eyes[eyes[:, 0] * sign > 0])
        away = points - middle
        far = np.linalg.norm(away, axis=1)
        low = (far < size + gap) & (far > size * 0.6) & (away[:, 1] < 0.3 * size)
        points[low] = middle + away[low] * ((size + gap) / far[low])[:, None]


def _own_fingers(skin, bones):
    """Where a finger has weights of its own, the running rig's one bone for all four gives way."""
    fingers = [i for i, b in enumerate(bones) if b[:-1] in {s + f for s in SIDES for f in FINGERS}]
    share = np.clip(skin.weights[:, fingers].sum(1), 0, 1)[:, None]
    others = np.setdiff1d(np.arange(len(bones)), fingers)
    rest_ = skin.weights[:, others]
    skin.weights[:, others] = rest_ / np.maximum(rest_.sum(1, keepdims=True), 1e-9) * (1 - share)


def _alive(human, ancestry, scan, objects, parts, bones):
    """How far each point of the face, brows, lashes and teeth moves when the face blinks, breathes and works."""
    from bl_ext.blender_org.mpfb.entities.clothes.mhclo import Mhclo
    from bl_ext.blender_org.mpfb.services.clothesservice import ClothesService

    fits = {}
    for part, (thing, path) in objects.items():
        if path:
            fits[part] = Mhclo()
            fits[part].load(path)
            fits[part].clothes = thing

    for name, (units, expressions) in ALIVE.items():
        keys = []
        for unit, weight in units.items():
            TargetService.load_target(human, f"{TARGETS}/expression/units/{ancestry}/{unit}.target.gz", weight=weight, name=f"{name}-{unit}")
            keys.append(human.data.shape_keys.key_blocks[f"{name}-{unit}"])
        keys.append(_shape(human, name, scan.expression(**expressions)))
        for part, (thing, _) in objects.items():
            if part in fits:
                ClothesService.fit_clothes_to_human(thing, human, fits[part])
            parts[part].alive = getattr(parts[part], "alive", {})
            posed = evaluated(thing, bones).points
            if part == "skin":
                clear_lids(posed, parts["eyes"].points)
            parts[part].alive[name] = posed - parts[part].points
        for key in keys:
            human.shape_key_remove(key)
    for part, fit in fits.items():
        ClothesService.fit_clothes_to_human(objects[part][0], human, fit)


def rest(rig, hinges):
    """Rest matrices, parents and heads of the skeleton, in armature space, with bones of our own for fingers and eyes."""
    bones = list(rig.data.bones)
    names = [b.name for b in bones]
    parents = [names.index(b.parent.name) if b.parent else -1 for b in bones]
    matrices = [np.array(b.matrix_local) for b in bones]
    for name, at in hinges.items():
        if name.endswith("Across"):
            continue
        over = "Head" if name.endswith("Eye") else name[:-1] + "A" if name.endswith("B") else ("Left" if name.startswith("Left") else "Right") + "Hand"
        parents.append(names.index(over))
        names.append(name)
        own = np.eye(4)
        own[:3, 3] = at
        matrices.append(own)
    return dict(names=names, index={n: i for i, n in enumerate(names)}, parents=parents, matrices=np.array(matrices), across={s: hinges[s + "Across"] for s in SIDES})


def limit_weights(weights, most=4):
    """At most four bones for each point, adding up to one."""
    kept = np.argsort(-weights, axis=1)[:, :most]
    values = np.take_along_axis(weights, kept, axis=1)
    total = values.sum(1, keepdims=True)
    if (total <= 1e-6).any():
        raise SystemExit(f"{int((total <= 1e-6).sum())} points follow no bone")
    return kept, values / total


def skin_matrices(poses, skeleton):
    """What each bone does to a point of the rest pose, for every step of a stride: [step, bone, 4, 4]."""
    return poses @ np.linalg.inv(skeleton["matrices"])[None]


def blend(points, weights, matrices):
    """Points in one pose, moved by their bones. `matrices` is [bone, 4, 4]."""
    joined = np.einsum("vb,bij->vij", weights, matrices)
    return np.einsum("vij,vj->vi", joined[:, :3, :3], points) + joined[:, :3, 3], joined

