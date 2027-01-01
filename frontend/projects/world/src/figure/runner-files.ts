// Reads a runner's file. Meshes are packed with meshopt, whose decoder is part of the app.
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Mesh } from 'three/webgpu';
import { unpackShapes } from './morph-shapes';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function loadRunner(address: string): Promise<GLTF> {
  const file = await loader.loadAsync(address);
  file.scene.traverse((o) => {
    if (o instanceof Mesh) unpackShapes(o.geometry);
  });
  return file;
}
