"""Writes one runner as a binary glTF: a skeleton, skinned parts with cloth shapes, pictures and one looped stride."""
import json
import struct

import numpy as np

TO_GLTF = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]], float)  # z up to y up
KINDS = {"f": 5126, "H": 5123, "I": 5125, "B": 5121}
SHAPE = {1: "SCALAR", 2: "VEC2", 3: "VEC3", 4: "VEC4", 16: "MAT4"}


def up(v):
    return v @ TO_GLTF[:3, :3].T


def quaternions(m):
    """Turn matrices [..., 3, 3] into x, y, z, w."""
    w = np.sqrt(np.maximum(0, 1 + m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2])) / 2
    x = np.sqrt(np.maximum(0, 1 + m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2])) / 2
    y = np.sqrt(np.maximum(0, 1 - m[..., 0, 0] + m[..., 1, 1] - m[..., 2, 2])) / 2
    z = np.sqrt(np.maximum(0, 1 - m[..., 0, 0] - m[..., 1, 1] + m[..., 2, 2])) / 2
    x = np.copysign(x, m[..., 2, 1] - m[..., 1, 2])
    y = np.copysign(y, m[..., 0, 2] - m[..., 2, 0])
    z = np.copysign(z, m[..., 1, 0] - m[..., 0, 1])
    q = np.stack([x, y, z, w], -1)
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


class Writer:
    def __init__(self, skeleton, seconds, poses, extras):
        self.chunks, self.size = [], 0
        self.doc = dict(
            asset=dict(version="2.0", generator="telo-run tools/blender/runners", extras=extras), scene=0, scenes=[dict(nodes=[0])],
            nodes=[dict(name="Runner", children=[])], meshes=[], skins=[], accessors=[], bufferViews=[], materials=[], textures=[], images=[],
            samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)],
            animations=[dict(name="run", channels=[], samplers=[])],
        )
        self.names = {}
        self._skeleton(skeleton, seconds, poses)

    def view(self, data, target=None):
        pad = -self.size % 4
        self.chunks.append(b"\0" * pad + data)
        self.size += pad
        v = dict(buffer=0, byteOffset=self.size, byteLength=len(data))
        if target:
            v["target"] = target
        self.size += len(data)
        self.doc["bufferViews"].append(v)
        return len(self.doc["bufferViews"]) - 1

    def accessor(self, array, kind="f", target=None, bounds=False, normalized=False):
        array = np.asarray(array)
        array = array.reshape(len(array), -1)
        typed = array.astype({"f": "<f4", "H": "<u2", "I": "<u4", "B": "u1"}[kind])
        a = dict(bufferView=self.view(typed.tobytes(), target), componentType=KINDS[kind], count=len(array), type=SHAPE[array.shape[1]])
        if normalized:
            a["normalized"] = True
        if bounds:
            a["min"], a["max"] = [float(x) for x in typed.min(0)], [float(x) for x in typed.max(0)]
        self.doc["accessors"].append(a)
        return len(self.doc["accessors"]) - 1

    def _skeleton(self, skeleton, seconds, poses):
        inverse = np.linalg.inv(TO_GLTF)
        rest = TO_GLTF @ skeleton["matrices"] @ inverse
        posed = TO_GLTF @ poses @ inverse
        nodes, first = self.doc["nodes"], 1
        self.joints = [first + i for i in range(len(rest))]
        steps = len(posed)
        times = self.accessor(np.linspace(0, seconds, steps + 1), bounds=True)
        self.times = times
        loop = lambda v: np.concatenate([v, v[:1]])
        for i, (name, parent) in enumerate(zip(skeleton["names"], skeleton["parents"])):
            own = rest[i] if parent < 0 else np.linalg.inv(rest[parent]) @ rest[i]
            moving = posed[:, i] if parent < 0 else np.linalg.inv(posed[:, parent]) @ posed[:, i]
            nodes.append(dict(name=name, translation=[float(x) for x in own[:3, 3]], rotation=[float(x) for x in quaternions(own[:3, :3])], children=[]))
            (nodes[0] if parent < 0 else nodes[first + parent])["children"].append(first + i)
            turn = quaternions(moving[:, :3, :3])
            for k in range(1, steps):
                if turn[k] @ turn[k - 1] < 0:
                    turn[k] = -turn[k]
            last = turn[:1] if turn[0] @ turn[-1] > 0 else -turn[:1]
            self._channel(first + i, "rotation", times, self.accessor(np.concatenate([turn, last])))
            if parent < 0 or name.startswith("Tail"):
                self._channel(first + i, "translation", times, self.accessor(loop(moving[:, :3, 3])))
        for n in nodes:
            if not n.get("children"):
                n.pop("children", None)
        self.doc["skins"].append(dict(joints=self.joints, skeleton=first, inverseBindMatrices=self.accessor(np.linalg.inv(rest).transpose(0, 2, 1))))

    def _channel(self, node, path, times, output):
        animation = self.doc["animations"][0]
        animation["samplers"].append(dict(input=times, output=output, interpolation="LINEAR"))
        animation["channels"].append(dict(sampler=len(animation["samplers"]) - 1, target=dict(node=node, path=path)))

    def picture(self, path):
        if path not in self.names:
            with open(path, "rb") as f:
                view = self.view(f.read())
            self.doc["images"].append(dict(bufferView=view, mimeType="image/png", name=path.rsplit("/", 1)[-1][:-4]))
            self.doc["textures"].append(dict(sampler=0, source=len(self.doc["images"]) - 1))
            self.names[path] = len(self.doc["textures"]) - 1
        return dict(index=self.names[path])

    def material(self, name, colour=None, normal=None, orm=None, factor=(1, 1, 1, 1), roughness=1.0, cutout=None, both=False):
        surface = dict(baseColorFactor=[float(f) for f in factor], metallicFactor=0.0, roughnessFactor=roughness)
        m = dict(name=name, pbrMetallicRoughness=surface)
        if colour:
            surface["baseColorTexture"] = self.picture(colour)
        if orm:
            surface["metallicRoughnessTexture"] = self.picture(orm)
            m["occlusionTexture"] = self.picture(orm)
        if normal:
            m["normalTexture"] = self.picture(normal)
        if cutout is not None:
            m["alphaMode"], m["alphaCutoff"] = "MASK", cutout
        if both:
            m["doubleSided"] = True
        self.doc["materials"].append(m)
        return len(self.doc["materials"]) - 1

    def mesh(self, name, part, material, bones, weights, shapes=None, mix=None, colours=None, flow=None):
        """A skinned mesh. `part.normal` holds normals; points are split where the picture has a seam."""
        corner = np.round(part.uvs.reshape(-1, 2), 6)
        key = np.concatenate([part.tris.reshape(-1, 1).astype(float), corner], 1)
        unique, index = np.unique(key, axis=0, return_inverse=True)
        at = unique[:, 0].astype(int)
        attributes = dict(
            POSITION=self.accessor(up(part.points[at]), target=34962, bounds=True), NORMAL=self.accessor(up(part.normal[at]), target=34962),
            TEXCOORD_0=self.accessor(np.stack([unique[:, 1], 1 - unique[:, 2]], 1), target=34962),
            JOINTS_0=self.accessor(bones[at], "B", 34962), WEIGHTS_0=self.accessor(weights[at], target=34962))
        if colours is not None:
            attributes["COLOR_0"] = self.accessor(np.round(np.clip(colours[at], 0, 1) * 255), "B", 34962, normalized=True)
        if flow is not None:
            attributes["TANGENT"] = self.accessor(np.concatenate([up(flow[at]), np.ones((len(at), 1))], 1), target=34962)
        primitive = dict(attributes=attributes, indices=self.accessor(index.reshape(-1, 1), "H" if len(at) < 65535 else "I", 34963), material=material)
        mesh = dict(name=name, primitives=[primitive])
        node = dict(name=name, mesh=len(self.doc["meshes"]), skin=0)
        if shapes is not None:
            primitive["targets"] = [dict(POSITION=self.accessor(up(p[at]), target=34962, bounds=True), NORMAL=self.accessor(up(n[at]), target=34962)) for p, n in shapes.values()]
            mesh["extras"] = dict(targetNames=list(shapes))
            mesh["weights"] = [0.0] * len(shapes) if mix is None else [float(v) for v in mix[0]]
        if shapes is not None and mix is not None:
            self._channel(len(self.doc["nodes"]), "weights", self.times, self.accessor(np.concatenate([mix, mix[:1]]).reshape(-1, 1)))
        self.doc["meshes"].append(mesh)
        self.doc["nodes"].append(node)
        self.doc["nodes"][0]["children"].append(len(self.doc["nodes"]) - 1)
        return len(at), len(part.tris)

    def write(self, path):
        body = b"".join(self.chunks)
        body += b"\0" * (-len(body) % 4)
        self.doc["buffers"] = [dict(byteLength=len(body))]
        text = json.dumps({k: v for k, v in self.doc.items() if v != []}, separators=(",", ":")).encode()
        text += b" " * (-len(text) % 4)
        with open(path, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(body)))
            f.write(struct.pack("<I4s", len(text), b"JSON") + text)
            f.write(struct.pack("<I4s", len(body), b"BIN\0") + body)
