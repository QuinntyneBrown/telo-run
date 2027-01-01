"""The human under the kit: one continuous MPFB body (CC0), shaped per runner, with a face that breathes."""
import math
import os

import bpy
import numpy as np
from mathutils import Quaternion

LOOK = os.environ["TELO_LOOK"].rstrip("/") + "/"
ASSETS = LOOK + "dl/sys/"
bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.mpfb")
from bl_ext.blender_org.mpfb.services.humanservice import HumanService  # noqa: E402
from bl_ext.blender_org.mpfb.services.targetservice import TargetService  # noqa: E402

TARGETS = os.path.join(os.path.dirname(TargetService.target_full_path("nose-hump-incr")), "..")

# A runner at work: lips parted, eyes a little narrowed against the light, brows down, no stare.
EFFORT = {
    "mouth-open": 0.03, "mouth-parling": 0.14, "mouth-retraction": 0.18, "eye-left-slit": 0.34, "eye-right-slit": 0.34,
    "eyebrows-left-down": 0.30, "eyebrows-right-down": 0.30, "nose-left-dilatation": 0.35, "nose-right-dilatation": 0.35,
}
RIG_GROUPS = (
    "finger", "wrist", "metacarpal", "upperarm", "lowerarm", "spine", "upperleg", "lowerleg", "foot", "toe", "head", "neck",
    "clavicle", "shoulder", "pelvis", "root", "jaw", "eye", "orbi", "oculi", "levator", "oris", "risorius", "special",
    "temporalis", "tongue", "breast",
)


def load_targets(human, ancestry, detail, effort, strain):
    """Shape the face and body with MakeHuman's own targets. `detail` names may start with `both:` for left and right."""
    for name, weight in detail.items():
        for target in [f"{side}-{name[5:]}" for side in "lr"] if name.startswith("both:") else [name]:
            path = TargetService.target_full_path(target)
            if not path:
                raise SystemExit(f"No MakeHuman target called {target}")
            TargetService.load_target(human, path, weight=weight, name=target)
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


def curl_fingers(human):
    """Curl the fingers loosely, as a runner holds them, each a little more than the last, before anything is fitted."""
    rig = HumanService.add_builtin_rig(human, "default")
    bpy.context.view_layer.update()
    mask = next(m for m in human.modifiers if m.type == "MASK")
    mask.show_viewport = False

    def shape():
        graph = bpy.context.evaluated_depsgraph_get()
        graph.update()
        return [v.co.copy() for v in human.evaluated_get(graph).data.vertices]

    before = shape()
    for side in "LR":
        bones = rig.data.bones
        first, last = bones[f"finger2-1.{side}"].head_local, bones[f"finger5-1.{side}"].head_local
        across = (last - first).normalized()
        along = (first - bones[f"wrist.{side}"].head_local).normalized()
        for finger, bends in ((2, (50, 62, 30)), (3, (58, 70, 34)), (4, (64, 76, 38)), (5, (68, 78, 40))):
            for joint, bend in enumerate(bends):
                pose = rig.pose.bones[f"finger{finger}-{joint + 1}.{side}"]
                axis = across if finger > 1 else (across + along * 0.9).normalized()
                pose.rotation_mode = "QUATERNION"
                turn = math.radians(bend) * (1 if side == "L" else -1)
                pose.rotation_quaternion = Quaternion(pose.bone.matrix_local.to_3x3().inverted() @ axis, turn)
        bpy.context.view_layer.update()
        _lay_thumb(rig, side, across)
    bpy.context.view_layer.update()
    after = shape()
    mask.show_viewport = True
    for modifier in [m for m in human.modifiers if m.type == "ARMATURE"]:
        human.modifiers.remove(modifier)
    human.parent = None
    bpy.data.objects.remove(rig)
    for group in [g for g in human.vertex_groups if g.name.startswith(RIG_GROUPS)]:
        human.vertex_groups.remove(group)
    key = human.shape_key_add(name="fist", from_mix=False)
    key.value = 1
    for i, (a, b) in enumerate(zip(before, after)):
        key.data[i].co = key.data[i].co + (b - a)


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
    load_targets(human, ancestry, look.get("face", {}), look.get("effort", (1.0, 1.0)), look.get("strain", {}))
    curl_fingers(human)
    calm_chest(human)
    rig = HumanService.add_builtin_rig(human, "cmu_mb")
    bones = [b.name for b in rig.data.bones]
    add = lambda path, kind: HumanService.add_mhclo_asset(path, human, asset_type=kind, subdiv_levels=0, material_type="MAKESKIN")
    eyes = add(ASSETS + "eyes/high-poly/high-poly.mhclo", "Eyes")
    brows = add(ASSETS + f"eyebrows/{look['brow']}/{look['brow']}.mhclo", "Eyebrows")
    lashes = add(ASSETS + "eyelashes/eyelashes01/eyelashes01.mhclo", "Eyelashes")
    teeth = add(ASSETS + "teeth/teeth_base/teeth_base.mhclo", "Teeth")
    parts = {
        "skin": evaluated(human, bones), "eyes": evaluated(eyes, bones), "brows": evaluated(brows, bones),
        "lashes": evaluated(lashes, bones), "teeth": evaluated(teeth, bones),
    }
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
    joints["lips"] = np.array([0, parts["teeth"].points[:, 1].min(), parts["teeth"].points[:, 2].mean()])
    return human, rig, parts, joints


def rest(rig):
    """Rest matrices, parents and heads of the skeleton, in armature space."""
    bones = list(rig.data.bones)
    index = {b.name: i for i, b in enumerate(bones)}
    return dict(
        names=[b.name for b in bones], index=index,
        parents=[index[b.parent.name] if b.parent else -1 for b in bones],
        matrices=np.array([np.array(b.matrix_local) for b in bones]),
    )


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

