// Reads a runner's file. Meshes are packed with meshopt, whose decoder is part of the app.
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { SkinnedMesh } from 'three/webgpu';
import { BufferAttribute, Mesh } from 'three/webgpu';
import { unpackShapes } from './morph-shapes';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function loadRunner(address: string): Promise<GLTF> {
  const file = await loader.loadAsync(address);
  file.scene.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    unpackShapes(o.geometry);
    if (o.name === 'top' || o.name === 'bottom') ease(o as SkinnedMesh, 0.005);
  });
  return file;
}

/** Lets cloth out by a few millimetres, so that no skin comes through it between two steps of the cloth's movement. */
function ease(mesh: SkinnedMesh, metres: number): void {
  const cloth = mesh.geometry;
  // Positions are parts of one box, which the bones' inverse matrices undo.
  const e = mesh.skeleton.boneInverses[0]!.elements;
  const step = metres / Math.hypot(e[0], e[1], e[2]);
  const at = cloth.getAttribute('position');
  const out = cloth.getAttribute('normal');
  const eased = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++)
    for (let c = 0; c < 3; c++)
      eased[i * 3 + c] = at.getComponent(i, c) + out.getComponent(i, c) * step;
  cloth.setAttribute('position', new BufferAttribute(eased, 3));
}
