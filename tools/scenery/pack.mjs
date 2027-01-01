// Makes the fetched CC0 materials small: node pack.mjs <fetched folder> <output folder>
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';

const need = createRequire(new URL("../blender/package.json", import.meta.url));
const { NodeIO, Document } = need("@gltf-transform/core");
const { ALL_EXTENSIONS, EXTMeshoptCompression } = need(
  "@gltf-transform/extensions",
);
const {
  dedup,
  prune,
  quantize,
  reorder,
  simplify,
  textureCompress,
  weld,
  mergeDocuments,
  unpartition,
} = need("@gltf-transform/functions");
const { MeshoptEncoder, MeshoptSimplifier } = need("meshoptimizer");
const sharp = need("sharp");

const [from, to] = process.argv.slice(2);
if (!from || !to)
  throw new Error("Usage: node pack.mjs <fetched folder> <output folder>");
await mkdir(to, { recursive: true });
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

// Ground close to the camera: colour and height in one picture, normals in another.
for (const [name, out, size] of [["gravel_floor", "gravel", 1024]]) {
  const at = (kind) => join(from, "textures", name, `${kind}.jpg`);
  await sharp(at("colour"))
    .resize(size)
    .webp({ quality: 80 })
    .toFile(join(to, `${out}.webp`));
  await sharp(at("normal"))
    .resize(size)
    .webp({ quality: 82 })
    .toFile(join(to, `${out}-normal.webp`));
}

// Rocks: one file, each stone in two sizes of detail.
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const all = new Document();
for (const name of ["rock_moss_set_01", "rock_moss_set_02"]) {
  const one = await io.read(join(from, "models", name, `${name}.gltf`));
  for (const mesh of one.getRoot().listMeshes())
    mesh.setName(`${name}-${mesh.getName()}`);
  mergeDocuments(all, one);
}
const scene = all.createScene("rocks");
for (const old of all.getRoot().listScenes()) {
  if (old === scene) continue;
  for (const node of old.listChildren()) scene.addChild(node);
  old.dispose();
}
all.getRoot().setDefaultScene(scene);
await all.transform(
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: 0.065, error: 0.02 }),
  textureCompress({
    encoder: sharp,
    targetFormat: "webp",
    resize: [1024, 1024],
    quality: 78,
    slots: /baseColor/,
  }),
  textureCompress({
    encoder: sharp,
    targetFormat: "webp",
    resize: [512, 512],
    quality: 80,
    slots: /normal|metallic|occlusion/,
  }),
  dedup(),
  prune(),
  unpartition(),
  reorder({ encoder: MeshoptEncoder, target: "size" }),
  quantize({ quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 12 }),
);
all
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
const bytes = await io.writeBinary(all);
await writeFile(join(to, "rocks.glb"), bytes);
console.log(
  "rocks.glb",
  Math.round(bytes.length / 1000),
  "kB",
  all
    .getRoot()
    .listMeshes()
    .map(
      (m) =>
        `${m.getName()} ${m.listPrimitives()[0].getIndices().getCount() / 3}`,
    )
    .join(", "),
);

// The mountains: fewer triangles between the same points, sector by sector, with the same edges.
const facts = JSON.parse(await readFile(join(to, 'place.json'), 'utf8'));
const { points: count, sectors, cell, step } = facts.far;
const far = gunzipSync(await readFile(join(to, 'far.bin')));
const whole = new Uint16Array(far.buffer.slice(far.byteOffset, far.byteOffset + count * 6));
const corners = new Uint32Array(far.buffer.slice(far.byteOffset + count * 6, far.byteOffset + far.length));
const places = new Float32Array(count * 3);
for (let i = 0; i < count; i++)
  places.set([whole[i] * cell, whole[count * 2 + i] * step, whole[count + i] * cell], i * 3);
if (corners.length === 0) throw new Error('far.bin has been packed before: run build_place.py first');
const kept = [];
let start = 0;
for (const many of sectors) {
  const part = corners.slice(start * 3, (start + many) * 3);
  start += many;
  kept.push(
    many === 0
      ? part
      : MeshoptSimplifier.simplify(part, places, 3, Math.round(many * 0.22) * 3, 0.004, ['LockBorder'])[0],
  );
}
const fewer = Uint16Array.from(kept.flatMap((part) => [...part]));
await writeFile(join(to, 'far-index.bin'), gzipSync(Buffer.from(fewer.buffer), { level: 9 }));
await writeFile(join(to, 'far.bin'), gzipSync(far.subarray(0, count * 6), { level: 9 }));
facts.far.sectors = kept.map((part) => part.length / 3);
await writeFile(join(to, 'place.json'), JSON.stringify(facts));
console.log('far-index.bin', fewer.length / 3, 'triangles of', corners.length / 3);
