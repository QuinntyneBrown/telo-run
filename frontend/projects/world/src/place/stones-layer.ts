// Stones beside the path and boulders in the meadow, from scans. They stand where chance puts them, never on the path.
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  attribute,
  float,
  Fn,
  mix,
  mx_noise_float,
  normalGeometry,
  positionGeometry,
  positionWorld,
  smoothstep,
  texture,
  transformNormalToView,
  varying,
  vec3,
} from 'three/tsl';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { MeshStandardMaterial, Node } from 'three/webgpu';
import type { BufferGeometry } from 'three/webgpu';
import {
  Group,
  BufferAttribute,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshStandardNodeMaterial,
  Vector3,
} from 'three/webgpu';
import type { CoursePath } from './course-path';
import type { PlaceFiles } from './place-files';
import { seeded } from './seeded';

type Vec3 = Node<'vec3'>;

export class StonesLayer {
  readonly object = new Group();
  private readonly parts: { mesh: Mesh; x: number; z: number; reach: number }[] = [];

  constructor(files: PlaceFiles, path: CoursePath, scans: GLTF, share = 1) {
    this.object.name = 'stones';
    const scanned: Mesh[] = [];
    scans.scene.updateMatrixWorld(true);
    scans.scene.traverse((o) => {
      if (o instanceof Mesh) scanned.push(o);
    });
    // The ones that lie well on a meadow, neither balanced on a point nor flat as a plate.
    const shapes = (share < 0.3 ? [3, 8] : [3, 6, 8, 12]).map((i) => scanned[i]!);
    const pebbles = (share < 0.3 ? [3] : [3, 4, 5]).map(pebble);
    const next = seeded(41);
    const size = new Vector3();
    /** Stones are drawn in stretches, so that those behind the camera cost nothing. */
    const stretch = 160;
    const groups = new Map<string, { shape: Mesh | BufferGeometry; at: number[] }>();
    for (let d = 4; d < path.length - 4; d += 0.62 / share) {
      const far = next();
      const big = next() > 0.965;
      const lateral = (next() < 0.5 ? -1 : 1) * (big ? 6.4 + far * 24 : 1.35 + far ** 2.4 * 20);
      const at = path.beside(d, lateral);
      if (files.metresFromPath(at.x, at.z) < (big ? 3 : 1.25)) continue;
      const tall = big ? 0.8 + next() ** 2 * 1.9 : 0.05 + next() ** 3 * 0.27;
      const from: readonly (Mesh | BufferGeometry)[] = big ? shapes : pebbles;
      const which = Math.floor(next() * from.length);
      const key = `${Math.floor(d / stretch)}:${big}:${which}`;
      let group = groups.get(key);
      if (!group) groups.set(key, (group = { shape: from[which]!, at: [] }));
      group.at.push(
        at.x,
        files.heightAt(at.x, at.z) - tall * 0.18,
        at.z,
        tall,
        next() * 6.283,
        0.85 + next() * 0.3,
      );
    }
    const dressed = new Map<MeshStandardMaterial, MeshStandardNodeMaterial>();
    for (const { shape, at } of groups.values()) {
      const big = shape instanceof Mesh;
      const source = (big ? shape : shapes[0]!).material as MeshStandardMaterial;
      let material = dressed.get(source);
      if (!material) dressed.set(source, (material = stone(source)));
      const plain = big ? loosened(shape).applyMatrix4(shape.matrixWorld) : shape.clone();
      plain.computeBoundingBox();
      plain.boundingBox!.getSize(size);
      const middle = plain.boundingBox!.getCenter(new Vector3());
      plain.translate(-middle.x, -plain.boundingBox!.min.y, -middle.z);
      plain.scale(1 / size.y, 1 / size.y, 1 / size.y);
      const g = new InstancedBufferGeometry();
      for (const name of ['position', 'normal', 'uv'])
        g.setAttribute(name, plain.getAttribute(name));
      g.setIndex(plain.getIndex());
      const count = at.length / 6;
      const place = new Float32Array(count * 4);
      const turn = new Float32Array(count * 2);
      let x = 0;
      let z = 0;
      for (let i = 0; i < count; i++) {
        place.set(at.slice(i * 6, i * 6 + 4), i * 4);
        turn.set(at.slice(i * 6 + 4, i * 6 + 6), i * 2);
        x += at[i * 6]! / count;
        z += at[i * 6 + 2]! / count;
      }
      g.setAttribute('place', new InstancedBufferAttribute(place, 4));
      g.setAttribute('turn', new InstancedBufferAttribute(turn, 2));
      g.instanceCount = count;
      const mesh = new Mesh(g, material);
      mesh.frustumCulled = false;
      mesh.castShadow = big;
      mesh.receiveShadow = true;
      this.object.add(mesh);
      this.parts.push({ mesh, x, z, reach: stretch * 0.8 });
    }
  }

  update(camera: Vector3, to: number): void {
    for (const p of this.parts)
      p.mesh.visible = Math.hypot(p.x - camera.x, p.z - camera.z) < to + p.reach;
  }
}

/** A copy with points as plain numbers. The file packs them into 16 bits between -1 and 1, and moving those clips them. */
function loosened({ geometry }: Mesh): BufferGeometry {
  const copy = geometry.clone();
  for (const name of ['position', 'normal']) {
    const packed = geometry.getAttribute(name);
    const free = new Float32Array(packed.count * 3);
    for (let i = 0; i < packed.count; i++)
      for (let c = 0; c < 3; c++) free[i * 3 + c] = packed.getComponent(i, c);
    copy.setAttribute(name, new BufferAttribute(free, 3));
  }
  return copy;
}

/** A loose stone of few triangles, for the hundreds that lie along the path. */
function pebble(seed: number): BufferGeometry {
  const next = seeded(seed);
  const g = mergeVertices(
    new IcosahedronGeometry(1, 1).deleteAttribute('normal').deleteAttribute('uv'),
    1e-3,
  );
  g.setAttribute(
    'uv',
    new BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2),
  );
  const at = g.getAttribute('position');
  const pushed = new Map<string, number>();
  for (let i = 0; i < at.count; i++) {
    const key = [at.getX(i), at.getY(i), at.getZ(i)].map((v) => v.toFixed(3)).join();
    let push = pushed.get(key);
    if (push === undefined) pushed.set(key, (push = 0.72 + next() * 0.5));
    at.setXYZ(i, at.getX(i) * push * 1.25, at.getY(i) * push * 0.7, at.getZ(i) * push);
    g.getAttribute('uv').setXY(i, 0.3 + at.getX(i) * 0.1, 0.5 + at.getZ(i) * 0.1);
  }
  g.computeVertexNormals();
  return g;
}

function stone(source: MeshStandardMaterial): MeshStandardNodeMaterial {
  const m = new MeshStandardNodeMaterial();
  m.name = 'stone';
  const place = attribute('place', 'vec4') as unknown as Node<'vec4'>;
  const turn = attribute('turn', 'vec2') as unknown as Node<'vec2'>;
  const spin = (v: Vec3): Vec3 =>
    Fn(() => {
      const c = turn.x.cos();
      const s = turn.x.sin();
      return vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c)));
    })() as unknown as Vec3;
  m.positionNode = spin(positionGeometry as unknown as Vec3)
    .mul(place.w)
    .add(place.xyz) as unknown as Vec3;
  m.normalNode = transformNormalToView(
    varying(spin(normalGeometry as unknown as Vec3)),
  ).normalize() as unknown as Vec3;
  const scan = texture(source.map!).rgb;
  const grey = scan.dot(vec3(0.33));
  const rough = mx_noise_float(positionWorld.mul(7)).mul(0.5).add(0.5);
  // The stone of this valley is pale gneiss with orange and grey lichen.
  const gneiss = mix(vec3(grey), scan, 0.35)
    .mul(vec3(1.7, 1.64, 1.56))
    .max(vec3(0.17, 0.16, 0.15))
    .mul(varying(turn.y));
  const lichen = smoothstep(
    0.66,
    0.78,
    mx_noise_float(positionWorld.mul(3.3).add(9)).mul(0.5).add(0.5),
  ).mul(0.5);
  const colour = mix(gneiss, vec3(0.42, 0.33, 0.14), lichen).mul(rough.mul(0.3).add(0.82));
  m.colorNode = colour as unknown as Vec3;
  // Light thrown back by the path and the meadow reaches the shaded side.
  m.emissiveNode = colour.mul(vec3(0.3, 0.27, 0.2)) as unknown as Vec3;
  m.roughnessNode = float(0.92);
  return m;
}
