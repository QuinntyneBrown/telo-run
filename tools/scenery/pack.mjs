// Makes the fetched CC0 materials small: node pack.mjs <fetched folder> <output folder>
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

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
  simplify({ simplifier: MeshoptSimplifier, ratio: 0.14, error: 0.02 }),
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
await readFile(join(to, "rocks.glb"));
