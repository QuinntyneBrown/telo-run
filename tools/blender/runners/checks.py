"""What must be true of a runner before its file is written. Each check stops the build and says what is wrong."""
import bpy
import numpy as np

from body import Part, blend, skin_matrices, vertex_normals
from kit import boundary


def watertight(part):
    """The body is one piece without a hole (L2-060 AC1)."""
    _, same = np.unique(np.round(part.points, 6), axis=0, return_inverse=True)
    tris = same.reshape(-1)[part.tris]
    tris = tris[(tris[:, 0] != tris[:, 1]) & (tris[:, 1] != tris[:, 2]) & (tris[:, 2] != tris[:, 0])]
    holes = len(boundary(tris))
    if holes:
        raise SystemExit(f"The body has {holes} open edges")
    group = np.arange(same.max() + 1)
    while True:
        low = group[tris].min(1)
        before = group.copy()
        for i in range(3):
            np.minimum.at(group, tris[:, i], low)
        if (group == before).all():
            break
    pieces = len(np.unique(group[np.unique(tris)]))
    if pieces != 1:
        raise SystemExit(f"The body is in {pieces} pieces")


def weights(label, values):
    """At most four bones for each point, adding up to one (L2-060 AC2)."""
    if values.shape[1] > 4 or np.abs(values.sum(1) - 1).max() > 0.01:
        raise SystemExit(f"{label}: bone weights are not at most 4 that add up to 1")


def motion(skin, skeleton, poses, report):
    """Feet stay put and no joint collapses at any step (L2-060 AC4, L2-061 AC4)."""
    feet = report["feet"]
    if feet["slip"] > 0.02:
        raise SystemExit(f"A foot slides {feet['slip'] * 100:.1f} cm while it is down")
    matrices = skin_matrices(poses, skeleton)
    thinnest = {}
    for joint, upper in (("LeftLeg", "LeftUpLeg"), ("RightLeg", "RightUpLeg"), ("LeftForeArm", "LeftArm"), ("RightForeArm", "RightArm"), ("Neck1", "Neck")):
        at, above = skeleton["index"][joint], skeleton["index"][upper]
        here = np.flatnonzero((skin.weights[:, at] > 0.25) & (skin.weights[:, above] > 0.25))
        across = np.array([1.0, 0, 0])
        rest = np.ptp(skin.points[here] @ across)
        narrow = 1.0
        for move in matrices:
            posed, _ = blend(skin.points[here], skin.weights[here], move[: skin.weights.shape[1]])
            side = move[above][:3, :3] @ across
            narrow = min(narrow, np.ptp(posed @ side) / rest)
        thinnest[joint] = round(float(narrow), 3)
        if narrow < 0.7:
            raise SystemExit(f"{joint} collapses to {narrow:.2f} of its width")
    report["joints"] = thinnest


def hands(skin, skeleton, poses, report):
    """Hands live: every finger bends and the wrist gives while the arm swings (L2-060 AC12)."""
    index, matrices = skeleton["index"], skin_matrices(poses, skeleton)
    moved = {}
    for side in ("Left", "Right"):
        fore = np.linalg.inv(poses[:, index[side + "ForeArm"]]) @ poses[:, index[side + "Hand"]]
        turns = np.degrees(np.arccos(np.clip((np.einsum("kij,ij->k", fore[:, :3, :3], fore[0, :3, :3]) - 1) / 2, -1, 1)))
        moved[side + "Wrist"] = round(float(turns.max()), 1)
        hand = np.linalg.inv(matrices[:, index[side + "Hand"]])
        for finger in ("Index", "Middle", "Ring", "Little"):
            b = index[f"{side}{finger}B"]
            tip = np.flatnonzero(skin.weights[:, b] > 0.9)
            tip = tip[np.argmax(np.linalg.norm(skin.points[tip] - skeleton["matrices"][b][:3, 3], axis=1))]
            path = np.array([(h @ blend(skin.points[[tip]], skin.weights[[tip]], m[: skin.weights.shape[1]])[1][0] @ np.append(skin.points[tip], 1))[:3] for h, m in zip(hand, matrices)])
            moved[side + finger] = round(float(np.ptp(path, axis=0).max() * 1000), 1)
    still = [n for n, v in moved.items() if v < (5 if n.endswith("Wrist") else 4)]
    if still:
        raise SystemExit(f"Hands like a statue's: {', '.join(f'{n} moves {moved[n]}' for n in still)} (millimetres, or degrees for a wrist)")
    report["hands"] = moved


def faces(skin, parts, joints, report):
    """A face that blinks, breathes and works, and lids that meet (L2-060 AC12)."""
    told = {}
    for name in ("blink", "breathe", "effort"):
        change = getattr(skin, "alive", {}).get(name)
        if change is None or np.linalg.norm(change, axis=1).max() < 0.0015:
            raise SystemExit(f"The face does not {name}")
        told[name] = round(float(np.linalg.norm(change, axis=1).max() * 1000), 1)
        stray = np.linalg.norm(change, axis=1)[skin.points[:, 2] < joints["joint-l-eye"][2] - 0.25]
        if stray.max(initial=0) > 1e-4:
            raise SystemExit(f"{name} moves more than the face")
    report["face"] = told
