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
