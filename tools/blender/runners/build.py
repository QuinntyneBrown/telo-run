"""Builds one runner for the web: blender -b --factory-startup -P build.py -- <name> <folder>

Writes <folder>/<name>/runner.glb with its pictures, and report.json with what was measured. pack.mjs makes the file small.
"""
import glob
import json
import math
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

import body as B  # noqa: E402
import checks  # noqa: E402
import gait  # noqa: E402
import glb  # noqa: E402
import hair as H  # noqa: E402
import kit as K  # noqa: E402
import paint as P  # noqa: E402
import shoe as S  # noqa: E402
from cast import CAST  # noqa: E402

STEPS = 40
name, out = sys.argv[sys.argv.index("--") + 1:][:2]
look = next(c for c in CAST if c["name"] == name)
look["skin_path"] = glob.glob(B.ASSETS + f"skins/{look['skin']}/*diffuse*.png")[0]
EYES = B.ASSETS + f"eyes/materials/{look.get('eye', 'brown')}_eye.png"
folder = os.path.join(out, name)
os.makedirs(folder, exist_ok=True)
began = time.time()


def log(*words):
    print(f"[{name} {time.time() - began:5.1f}s]", *words, flush=True)


def occlusion(parts, poses, skeleton, rays=28, phases=4, reach=0.45):
    """How open each point is to the sky and the ground, from 0 to 1, as an average over the stride."""
    golden = math.pi * (3 - math.sqrt(5))
    i = np.arange(rays) + 0.5
    r, a = np.sqrt(i / rays), golden * i
    around = np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)], 1)
    matrices = B.skin_matrices(poses, skeleton)
    open_ = [np.zeros(len(p.points)) for p in parts]
    for phase in range(phases):
        move = matrices[int(phase * len(poses) / phases)]
        posed, turned, base, tris = [], [], 0, []
        for p in parts:
            at, joined = B.blend(p.points, p.weights, move[: p.weights.shape[1]])
            posed.append(at)
            turned.append(np.einsum("vij,vj->vi", joined[:, :3, :3], p.normal))
            tris.append(p.tris + base)
            base += len(at)
        tree = K.tree(np.concatenate(posed), np.concatenate(tris))
        for n, (at, normal) in enumerate(zip(posed, turned)):
            normal = normal / np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
            helper = np.where(np.abs(normal[:, :1]) > 0.8, [[0, 1.0, 0]], [[1.0, 0, 0]])
            side = np.cross(normal, helper)
            side /= np.linalg.norm(side, axis=1, keepdims=True)
            other = np.cross(normal, side)
            for v in range(len(at)):
                start = Vector(at[v] + normal[v] * 0.0035)
                directions = around[:, :1] * side[v] + around[:, 1:2] * other[v] + around[:, 2:] * normal[v]
                hits = 0.0
                for d in directions:
                    distance = tree.ray_cast(start, d, reach)[3]
                    if distance is not None:
                        hits += 1 - (distance / reach) ** 1.5
                open_[n][v] += 1 - hits / rays
    return [o / phases for o in open_]


human, rig, parts, joints, hinges = B.build(look)
skeleton = B.rest(rig, hinges)
skin = parts["skin"]
skin.weights = B.limit_weights(skin.weights)
bones, values = skin.weights
skin.weights = np.zeros((len(skin.points), len(skeleton["names"])))
np.put_along_axis(skin.weights, bones, values, 1)
skin.normal = B.vertex_normals(skin.points, skin.tris)
checks.faces(skin, parts, joints, report := {})
checks.watertight(skin)
log("body", len(skin.points), "points")

shoes = {s: S.shoe(skin, skeleton, s) for s in ("Left", "Right")}
stride = gait.read_stride(f"{B.LOOK}dl/cmu/{look['take']}.bvh", STEPS)
poses, natural = gait.retarget(rig, stride, skeleton)
poses = gait.steady_head(poses, skeleton)
soles = {s: (p.points, p.weights) for s, p in shoes.items()}
poses, speed, feet = gait.ground_feet(poses, skeleton, soles, natural, stride["seconds"])
poses = gait.alive(poses, skeleton, look["seed"], look.get("supple", 1.0))
checks.hands(skin, skeleton, poses, report)
log("hands", report["hands"], "face", report["face"])
log("stride %.3f s, %.2f m/s" % (stride["seconds"], speed), feet)

marks = K.landmarks(rig)
garments = K.make(human, rig, skeleton, skin, look)
for g in garments:
    g.rest = g.part.points.copy()
skin_tree = K.tree(skin.points, skin.tris)
loose = [g for g in garments if not g.tight]
for g in loose:
    g.ease = np.array([skin_tree.find_nearest(Vector(p))[3] for p in g.part.points])
    top = marks["waist"] - 0.03 if g.name == "bottom" else marks["shoulder"][2] - 0.02
    g.hang = (top - g.part.points[:, 2]) / (top - g.hem if g.name == "bottom" else top - g.low)
loose.sort(key=lambda g: g.name)  # the shorts first, then the top over them
below = next((g for g in garments if g.name == "bottom" and g.tight), None)
K.simulate(loose, skeleton, skin, below, poses, stride["seconds"], speed, K.pin_weights(loose, marks), look["seed"])
covers = [(K.tree(g.rest, g.part.tris), g.part.tris, g) for g in garments]
covers = [(tree, g.edge[tris].min(1), g.tight) for tree, tris, g in covers]
for g in garments:
    if g.tight:
        K.still(g)
    if g.name == "bottom" and look["top"]["cut"] != "crop":
        K.tuck(g, next(o.low for o in garments if o.name == "top"))
    K.add_hems(g)
    K.lay_flat(g, marks)
    log(g.name, len(g.part.points), g.report)

tall = look["shoes"].get("sock_height", 0.085)
socks = [S.sock(human, skeleton, skin, marks, s, tall) for s in ("Left", "Right")] if look["bottom"]["cut"] != "tights" else []
footwear = S.join([shoes["Left"], shoes["Right"], *socks])

# Skin that lies well inside kit or shoes is not kept.
under = np.zeros(len(skin.points))
covered = (skin.points[:, 2] < marks["ankle"][2] + tall - 0.03) & (np.abs(skin.points[:, 0]) < 0.35)
for i, (p, n) in enumerate(zip(skin.points, skin.normal)):
    for tree, edge, tight in covers:
        at, _, face, distance = tree.ray_cast(Vector(p) - Vector(n) * 0.002, Vector(n), 0.07)
        if at is not None:
            under[i] = max(under[i], min(max((edge[face] - 0.006) / 0.03, 0), 1))
        if at is not None and edge[face] > (0.03 if tight else 0.062):
            covered[i] = True
shown = skin.keep(np.flatnonzero(~covered[skin.tris].all(1)))
shown.normal = skin.normal[shown.source]
# What is left under the edge of the kit sinks a little, so that no swing of an arm brings it through.
shown.points = shown.points - shown.normal * 0.012 * under[shown.source][:, None]
log("skin shown", len(shown.points))

spec = look["hair"]
if spec.get("tail"):
    swinging = H.tail(parts["tail"], spec["tail"], skeleton, joints, skin)
    poses = H.swing(poses, skeleton, stride["seconds"], speed, spec["tail"]["heavy"])
hair = H.shells(skin, {**skeleton, "index": skeleton["index"]}, joints, spec)
beard = H.shells(skin, skeleton, joints, {**spec, "pulled": False, "edge": 0.030}, beard=True) if spec.get("beard") else None
for p in (parts["eyes"], parts["brows"], parts["lashes"], parts["teeth"]):
    p.normal = B.vertex_normals(p.points, p.tris)

solid = [shown, *(g.part for g in garments), footwear]
for g in garments:
    g.part.normal = g.normal
open_ = occlusion(solid, poses, skeleton)
log("occlusion")

# Skin under the brows is a little darker, so that a face keeps its brows where the cards are left out.
browed = np.zeros(len(skin.points))
brow_tree = K.tree(parts["brows"].points, parts["brows"].tris)
for i in np.flatnonzero(np.abs(skin.points[:, 2] - joints["joint-l-eye"][2]) < 0.05):
    far = brow_tree.find_nearest(Vector(skin.points[i]), 0.02)[3]
    if far is not None:
        browed[i] = np.clip(1 - (far - 0.001) / 0.003, 0, 1) * 0.2 * (abs(skin.points[i, 0]) > 0.014)

bib = P.load(f"{B.LOOK}bib-{name}.png")
pictures = dict(
    skin=P.skin(look, shown, open_[0], np.maximum.reduce([hair.roots, browed, beard.roots * 0.6 if beard else browed])[shown.source], skin.lips[shown.source]), kit=P.kit(look, garments, marks, open_[1:3], bib),
    shoe=P.shoe(look, footwear, open_[3], S.LAYOUT))
files = {}
for part, maps in pictures.items():
    for kind, picture in zip(("colour", "normal", "orm"), maps):
        files[f"{part}-{kind}"] = f"{folder}/{part}-{kind}.png"
        P.save(files[f"{part}-{kind}"], picture)
log("pictures")

report |= dict(name=name, metresPerSecond=speed, strideSeconds=stride["seconds"], height=float(skin.points[:, 2].max() - skin.points[:, 2].min()), feet=feet,
              cloth={g.name: g.report for g in garments}, meshes={})
count = len(skeleton["names"])


def rigged(part):
    weights = part.weights
    if weights.shape[1] < count:
        weights = np.concatenate([weights, np.zeros((len(weights), count - weights.shape[1]))], 1)
    return B.limit_weights(weights)


extras = dict(name=name, metresPerSecond=round(speed, 4), strideSeconds=round(stride["seconds"], 4), height=round(report["height"], 3),
              hair=dict(colour=spec["colour"], curl=spec.get("curl", 0), rows=spec.get("rows", 0), pulled=bool(spec.get("pulled")), layers=spec["layers"], lean=spec.get("lean", .4),
                        **({"tail": "braid" if "braid" in spec["tail"]["asset"] else "loose"} if spec.get("tail") else {})))
w = glb.Writer(skeleton, stride["seconds"], poses, extras)
m_skin = w.material("skin", files["skin-colour"], files["skin-normal"], files["skin-orm"])
m_kit = w.material("kit", files["kit-colour"], files["kit-normal"], files["kit-orm"], both=True)
m_shoe = w.material("shoe", files["shoe-colour"], files["shoe-normal"], files["shoe-orm"])
m_eyes = w.material("eyes", EYES, roughness=0.1)
hue = [float(c) ** 2.2 for c in P.hexed(spec["colour"])]
m_teeth = w.material("teeth", B.ASSETS + "teeth/teeth_base/teeth.png", roughness=0.25)
m_brow = w.material("brows", glob.glob(B.ASSETS + f"eyebrows/{look['brow']}/*.png")[0], factor=(*(c * 0.55 for c in hue), 1), roughness=0.8, cutout=0.35, both=True)
m_lash = w.material("lashes", glob.glob(B.ASSETS + "eyelashes/eyelashes01/*.png")[0], factor=(.02, .02, .02, 1), roughness=0.7, cutout=0.35, both=True)
m_hair = w.material("hair", factor=(*hue, 1), roughness=0.55)


def add(label, part, material, **more):
    bones_, values_ = rigged(part)
    checks.weights(label, values_)
    points, faces = w.mesh(label, part, material, bones_, values_, **more)
    report["meshes"][label] = dict(points=points, triangles=faces)


def living(part, source=None):
    """The shapes of a face as the file keeps them: how far each point moves, and how its normal turns."""
    whole = skin if source is not None else part
    pick = slice(None) if source is None else source
    return {n: (c[pick], (B.vertex_normals(whole.points + c, whole.tris) - whole.normal)[pick]) for n, c in whole.alive.items()}


add("skin", shown, m_skin, shapes=living(shown, shown.source))
for g in garments:
    shapes = None if g.shapes is None else {f"cloth{i}": s for i, s in enumerate(zip(g.shapes, g.shape_normals))}
    add(g.name, g.part, m_kit, shapes=shapes, mix=g.mix)
add("shoes", footwear, m_shoe)
add("eyes", parts["eyes"], m_eyes)
for label, material in (("teeth", m_teeth), ("brows", m_brow), ("lashes", m_lash)):
    add(label, parts[label], material, shapes=living(parts[label]))
add("hair", hair, m_hair, colours=hair.marks, flow=hair.flow)
if beard is not None:
    add("beard", beard, w.material("beard", factor=(*hue, 1), roughness=0.55), colours=beard.marks, flow=beard.flow)
if spec.get("tail"):
    asset = spec["tail"]["asset"]
    picture = P.load(glob.glob(B.ASSETS + f"hair/{asset}/*diffuse*.png")[0], 1024)
    grey = picture[..., :3].mean(-1, keepdims=True)
    solid_ = picture[..., 3:] > 0.5
    picture = np.concatenate([np.clip(grey / max(float(grey[solid_].mean()), 1e-3) * 0.55, 0, 1).repeat(3, -1), picture[..., 3:]], -1)
    P.save(f"{folder}/tail-colour.png", picture)
    bright = [min(1, c / 0.27) for c in hue]
    add("tail", swinging, w.material("tail", f"{folder}/tail-colour.png", factor=(*bright, 1), roughness=0.5, cutout=0.4, both=True))

# Further away: one mesh, one picture.
ATLAS = dict(skin=(0, .5, .5), kit=(.5, .5, .5), shoe=(0, 0, .5), hair=(.5, .25, .25), eyes=(.75, .25, .25))
whole = np.ones((1024, 1024, 3), np.float32) * 0.5
rough = np.ones((512, 512, 3), np.float32) * [1, .7, 0]
bump = np.ones((512, 512, 3), np.float32) * [.5, .5, 1]


def shrink(picture, size):
    step = picture.shape[0] // size
    return picture[: size * step, : size * step].reshape(size, step, size, step, -1).mean((1, 3)) if step > 1 else picture


for part, (u, v, size) in ATLAS.items():
    x, y, n = int(u * 1024), int(v * 1024), int(size * 1024)
    if part in pictures:
        colour, normal, orm = pictures[part]
        whole[y:y + n, x:x + n] = shrink(colour, n)
        bump[y // 2:(y + n) // 2, x // 2:(x + n) // 2] = shrink(normal, n // 2)
        rough[y // 2:(y + n) // 2, x // 2:(x + n) // 2] = shrink(orm, n // 2)
    elif part == "hair":
        whole[y:y + n, x:x + n] = P.hexed(spec["colour"]) * (0.75 + 0.5 * P.noise(n, 32, 2))[..., None]
    else:
        whole[y:y + n, x:x + n] = shrink(P.load(EYES)[..., :3], n)
for kind, picture in (("colour", whole), ("normal", bump), ("orm", rough)):
    P.save(f"{folder}/far-{kind}.png", picture)
m_far = w.material("far", f"{folder}/far-colour.png", f"{folder}/far-normal.png", f"{folder}/far-orm.png", both=True)
def grown(cap, marks, least):
    """The part of a scalp or beard where hair stands thick. From far away its thin edge would be a solid patch on the face."""
    kept = cap.keep(np.flatnonzero(marks[cap.tris][:, :, 1].min(1) > least))
    kept.normal = cap.normal[kept.source]
    return kept


pieces = [("skin", shown), *(("kit", g.part) for g in garments), ("shoe", footwear), ("hair", grown(hair.cap, hair.marks, 0.3)), ("eyes", parts["eyes"])]
if beard is not None:
    pieces.append(("hair", grown(beard.cap, beard.marks, 0.55)))
if spec.get("tail"):
    pieces.append(("hair", swinging))
placed = []
for part, piece in pieces:
    u, v, size = ATLAS[part]
    uv = np.mod(piece.uvs, 1.0) if part == "hair" else piece.uvs
    copy = B.Part(piece.points, piece.tris, np.array([u, v]) + uv * size, np.concatenate([piece.weights, np.zeros((len(piece.points), count - piece.weights.shape[1]))], 1))
    copy.normal = piece.normal
    placed.append(copy)
joined = S.join(placed)
# The figures for further away go out whole here. pack.mjs takes triangles from them, seams and all.
for label in ("middle", "distant"):
    add(label, joined, m_far)
w.write(f"{folder}/runner.glb")
checks.motion(skin, skeleton, poses, report)
report["seconds"] = round(time.time() - began, 1)
with open(f"{folder}/report.json", "w") as f:
    json.dump(report, f, indent=1)
log("done", report["meshes"])
