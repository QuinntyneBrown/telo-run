// Makes the built runners small enough for the web: node pack.mjs <built folder> <assets folder> [name ...]
// Pictures become WebP, numbers are quantized and meshes are compressed with meshopt. Writes runners.json beside the files.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, quantize, reorder, resample, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

/** Widest side and quality of each picture. The face is seen from close, a far figure is not. */
const pictures = [
  { pattern: /^skin-colour$/, resize: [2048, 2048], quality: 82 },
  { pattern: /^skin-normal$/, resize: [1024, 1024], quality: 82 },
  { pattern: /^(kit|shoe)-colour$/, resize: [1024, 1024], quality: 86 },
  { pattern: /^(kit|shoe)-normal$/, resize: [768, 768], quality: 84 },
  { pattern: /-orm$/, resize: [512, 512], quality: 80 },
  { pattern: /^far-/, resize: [512, 512], quality: 80 },
  { pattern: /^tail-colour$/, resize: [512, 512], quality: 82 },
  { pattern: /^(eyebrow|eyelash)/, resize: [256, 256], quality: 82 },
  { pattern: /^teeth$/, resize: [256, 256], quality: 82 },
  { pattern: /_eye$/, resize: [512, 512], quality: 84 },
];
/** L2-064 and docs/detailed-designs/course/build-and-load-the-assets: everything is at most 30 MB, and eight runners share it. */
const MOST_BYTES = 2_400_000;

const [built, assets, ...only] = process.argv.slice(2);
if (!built || !assets) throw new Error('Usage: node pack.mjs <built folder> <assets folder> [name ...]');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
  .setLogger(new Logger(Logger.Verbosity.ERROR));
await mkdir(assets, { recursive: true });

const names = (await readdir(built, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
for (const name of names.filter((n) => only.length === 0 || only.includes(n))) {
  const document = await io.read(join(built, name, 'runner.glb'));
  document.setLogger(new Logger(Logger.Verbosity.ERROR));
  await document.transform(
    dedup(),
    resample({ tolerance: 2e-5 }),
    ...pictures.map(({ pattern, resize, quality }) =>
      textureCompress({ encoder: sharp, targetFormat: 'webp', pattern, resize, quality, effort: 6 }),
    ),
    prune({ keepAttributes: true, keepExtras: true }),
    reorder({ encoder: MeshoptEncoder, target: 'size' }),
    quantize({ quantizePosition: 14, quantizeNormal: 9, quantizeTexcoord: 13, quantizeWeight: 8, quantizationVolume: 'scene' }),
  );
  document
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  const bytes = await io.writeBinary(document);
  if (bytes.byteLength > MOST_BYTES) throw new Error(`${name} is ${bytes.byteLength} bytes, over ${MOST_BYTES}`);
  await writeFile(join(assets, `${name}.glb`), bytes);
  console.log(name, Math.round(bytes.byteLength / 1000), 'kB');
}

const files = (await readdir(assets)).filter((f) => f.endsWith('.glb')).sort();
const list = await Promise.all(
  files.map(async (file) => {
    const bytes = await readFile(join(assets, file));
    const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
    return { ...json.asset.extras, file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }),
);
await writeFile(join(assets, 'runners.json'), `${JSON.stringify({ version: 1, runners: list }, null, 2)}\n`);
