// The barns of Findeln: dark larch walls on stone feet, under stone roofs, each on its real plan.
import {
  attribute,
  float,
  mix,
  mx_noise_float,
  positionLocal,
  positionWorld,
  smoothstep,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MeshStandardNodeMaterial,
} from 'three/webgpu';
import type { PlaceFiles } from './place-files';

type Vec3 = Node<'vec3'>;

export class HousesLayer {
  readonly object = new Group();

  constructor(files: PlaceFiles) {
    this.object.name = 'houses';
    const points: number[] = [];
    const kinds: number[] = [];
    /** Metres along a wall from its middle, and above its foot. */
    const spots: number[] = [];
    const quad = (
      kind: number,
      walls: readonly (readonly [number, number])[],
      ...corners: (readonly [number, number, number])[]
    ): void => {
      for (const i of corners.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) {
        points.push(...corners[i]!);
        kinds.push(kind);
        spots.push(...(walls[i] ?? [0, -9]));
      }
    };
    for (const [east, north, low, long, wide, tall, turn] of files.facts.houses) {
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      // On a slope the floor lies near the upper side and the stone foot reaches down to the lower one.
      const ground = [-1, 0, 1].flatMap((a) =>
        [-1, 0, 1].map((b) => {
          const x = east + (a * long * c - b * wide * s) / 2 - files.origin.east;
          const z = -(north + (a * long * s + b * wide * c) / 2 - files.origin.north);
          return files.heightAt(x, z) + files.origin.up;
        }),
      );
      const top = Math.max(...ground);
      if (top - Math.min(...ground) > 7) continue;
      const up = Math.max(low, top - 0.9);
      const at = (a: number, h: number, b: number): readonly [number, number, number] => [
        east + a * c - b * s - files.origin.east,
        up + h - files.origin.up,
        -(north + a * s + b * c - files.origin.north),
      ];
      const l = long / 2;
      const w = wide / 2;
      const ridge = Math.max(tall, 4.2);
      const eave = ridge - Math.min(wide * 0.3, 2.2);
      const foot = Math.min(-1.5, Math.min(...ground) - up - 0.5);
      const side = (half: number): readonly (readonly [number, number])[] => [
        [-half, foot],
        [half, foot],
        [half, eave],
        [-half, eave],
      ];
      quad(0, side(l), at(-l, foot, -w), at(l, foot, -w), at(l, eave, -w), at(-l, eave, -w));
      quad(0, side(l), at(l, foot, w), at(-l, foot, w), at(-l, eave, w), at(l, eave, w));
      for (const e of [-1, 1]) {
        const order = [
          at(l * e, foot, -w * e),
          at(l * e, foot, w * e),
          at(l * e, eave, w * e),
          at(l * e, eave, -w * e),
        ] as const;
        quad(0, side(w), ...order);
        quad(0, [], order[3], order[2], at(l * e, ridge, 0));
      }
      const o = 0.6;
      const drop = (ridge - eave) * (o / w);
      for (const e of [-1, 1]) {
        const a = at(-l - o, eave - drop, (w + o) * e);
        const b = at(l + o, eave - drop, (w + o) * e);
        const d = at(l + o, ridge + 0.05, 0);
        const f = at(-l - o, ridge + 0.05, 0);
        if (e > 0) quad(1, [], a, b, d, f);
        else quad(1, [], b, a, f, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    g.setAttribute('kind', new BufferAttribute(new Float32Array(kinds), 1));
    g.setAttribute('spot', new BufferAttribute(new Float32Array(spots), 2));
    g.computeVertexNormals();
    const m = new MeshStandardNodeMaterial();
    m.name = 'houses';
    m.side = 2;
    const kind = attribute('kind', 'float');
    const plank = smoothstep(0.02, 0.05, positionLocal.y.mul(3.2).fract()).mul(0.3).add(0.7);
    const stain = mx_noise_float(positionWorld.mul(0.9)).mul(0.25).add(0.9);
    // Small windows in pale frames, a door, and a foot of rough stone.
    const spot = attribute('spot', 'vec2') as unknown as Node<'vec2'>;
    const beside = spot.x.add(1.3).div(2.6).fract().sub(0.5).abs().mul(2.6);
    const over = spot.y.sub(1.95).abs();
    const pane = (half: number): Node<'float'> =>
      smoothstep(half, half - 0.04, beside).mul(smoothstep(half * 1.2, half * 1.2 - 0.04, over));
    const logs = mix(
      vec3(0.05, 0.034, 0.025).mul(plank),
      vec3(0.2, 0.19, 0.18).mul(mx_noise_float(positionWorld.mul(3)).mul(0.4).add(0.8)),
      smoothstep(0.55, 0.45, spot.y).mul(smoothstep(-5, -4, spot.y)),
    );
    const wood = mix(
      mix(logs, vec3(0.24, 0.2, 0.15), pane(0.4)),
      vec3(0.02, 0.026, 0.034),
      pane(0.3),
    );
    const slate = vec3(0.3, 0.29, 0.28).mul(
      mx_noise_float(positionWorld.mul(4)).mul(0.3).add(0.85),
    );
    m.colorNode = mix(wood, slate, kind).mul(stain) as unknown as Vec3;
    m.roughnessNode = float(0.9);
    const mesh = new Mesh(g, m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.object.add(mesh);
  }
}
