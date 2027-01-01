// The real trees of the valley, each at its own place and height: arolla pine and larch, full close by and a picture far off.
import {
  attribute,
  dot,
  float,
  Fn,
  hash,
  mix,
  positionGeometry,
  positionViewDirection,
  sin,
  texture,
  transformNormalToView,
  uniform,
  vec2,
  smoothstep,
  uv,
  varying,
  vec3,
  vertexColor,
  normalGeometry,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BufferAttribute,
  CanvasTexture,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearMipmapLinearFilter,
  Mesh,
  Sphere,
  SRGBColorSpace,
  Vector3,
} from 'three/webgpu';
import { SoftPhysicalMaterial } from '../figure/soft-light';
import type { PlaceFiles } from './place-files';
import { seeded } from './seeded';

type Vec3 = Node<'vec3'>;
type Num = Node<'float'>;

interface Level {
  readonly mesh: Mesh;
  readonly places: InstancedBufferAttribute;
  readonly to: number;
  count: number;
}

export class TreesLayer {
  readonly object = new Group();
  readonly time = uniform(0);
  private readonly kinds: Level[][];
  private readonly larch: Uint8Array;

  constructor(
    private readonly files: PlaceFiles,
    share = 1,
  ) {
    this.object.name = 'trees';
    const spray = [sprayPicture(1, false), sprayPicture(2, true)];
    const whole = [treePicture(false), treePicture(true)];
    const total = files.trees.length / 4;
    this.larch = Uint8Array.from({ length: total }, (_, i) => {
      // Larches stand more in the open, pines more in the wood: the photo's seasons cannot tell, so chance does.
      const n =
        Math.sin(files.trees[i * 4]! * 12.9898 + files.trees[i * 4 + 2]! * 78.233) * 43758.5453;
      return n - Math.floor(n) < 0.42 ? 1 : 0;
    });
    this.kinds = [0, 1].map((kind) => {
      const level = (detail: 0 | 1 | 2, to: number, most: number): Level => {
        const g = treeGeometry(kind === 1, detail);
        const places = new InstancedBufferAttribute(new Float32Array(most * 4), 4);
        places.setUsage(DynamicDrawUsage);
        g.setAttribute('place', places);
        const mesh = new Mesh(
          g,
          detail === 0
            ? this.material(spray[kind]!, kind === 1, false)
            : this.material(whole[kind]!, kind === 1, true),
        );
        mesh.frustumCulled = false;
        mesh.castShadow = detail < 2;
        mesh.receiveShadow = detail < 2;
        this.object.add(mesh);
        return { mesh, places, to, count: 0 };
      };
      return [level(0, 46 * share, 160), level(1, 190 * share, 1400), level(2, 1700, 12000)];
    });
  }

  private material(spray: CanvasTexture, larch: boolean, whole: boolean): SoftPhysicalMaterial {
    const m = new SoftPhysicalMaterial();
    m.name = larch ? 'larch' : 'pine';
    m.side = DoubleSide;
    const place = attribute('place', 'vec4') as unknown as Node<'vec4'>;
    const chance = hash(place.x.mul(3.1).add(place.z.mul(7.7)));
    const grown = Fn(() => {
      const turn = chance.mul(6.283);
      const c = turn.cos();
      const s = turn.sin();
      const g = positionGeometry;
      const wide = place.w.mul(mix(float(1.15), float(1.75), hash(chance.mul(91))));
      const sway = sin(this.time.mul(1.1).add(place.x)).mul(g.y.mul(g.y)).mul(0.012).mul(place.w);
      const x = g.x.mul(c).sub(g.z.mul(s)).mul(wide).add(sway);
      const z = g.x.mul(s).add(g.z.mul(c)).mul(wide);
      return vec3(x.add(place.x), g.y.mul(place.w).add(place.y).sub(0.15), z.add(place.z));
    })();
    m.positionNode = grown as unknown as Vec3;
    const turned = Fn(() => {
      const turn = chance.mul(6.283);
      const n = normalGeometry;
      return vec3(
        n.x.mul(turn.cos()).sub(n.z.mul(turn.sin())),
        n.y,
        n.x.mul(turn.sin()).add(n.z.mul(turn.cos())),
      );
    })();
    m.normalNode = transformNormalToView(varying(turned)).normalize() as unknown as Vec3;
    // A whole tree is one of two that were drawn side by side.
    const other = varying(smoothstep(0.5, 0.501, hash(chance.mul(57)))).mul(0.5);
    const picture = texture(spray, whole ? uv().mul(vec2(0.5, 1)).add(vec2(other, 0)) : uv());
    const bark = whole ? picture.b.sub(picture.r).mul(4).clamp(0, 1) : vertexColor().r;
    const deep = vertexColor().g;
    const tone = varying(chance);
    const needles = larch
      ? mix(vec3(0.13, 0.2, 0.045), vec3(0.2, 0.25, 0.07), tone)
      : mix(vec3(0.035, 0.065, 0.028), vec3(0.06, 0.1, 0.04), tone);
    const colour = mix(
      needles.mul(picture.r.mul(1.1).add(0.35)),
      vec3(0.13, 0.085, 0.06),
      bark,
    ).mul(deep.mul(0.75).add(0.25)) as unknown as Vec3;
    m.colorNode = colour;
    m.opacityNode = whole ? picture.a : mix(picture.a, float(1), bark);
    m.alphaTestNode = float(whole ? 0.28 : 0.4);
    m.roughnessNode = float(0.85);
    m.specularIntensity = 0.2;
    m.aoNode = deep as unknown as Num;
    m.softLight = ({ lightDirection, lightColor }) => {
      const through = dot(positionViewDirection, lightDirection.negate()).clamp(0, 1).pow(3);
      return colour
        .mul(vec3(1.3, 1.2, 0.6))
        .mul(lightColor)
        .mul(through.mul(0.6).add(0.1))
        .mul(float(1).sub(bark))
        .mul(0.318) as unknown as Vec3;
    };
    return m;
  }

  update(camera: Vector3, sees: (sphere: Sphere) => boolean): void {
    const { trees } = this.files;
    for (const kind of this.kinds) for (const level of kind) level.count = 0;
    for (let i = 0; i < trees.length; i += 4) {
      const away = Math.hypot(trees[i]! - camera.x, trees[i + 2]! - camera.z);
      const levels = this.kinds[this.larch[i / 4]!]!;
      const n = away < levels[0]!.to ? 0 : away < levels[1]!.to ? 1 : 2;
      const tall = trees[i + 3]!;
      // A tree out of the picture still counts if its shadow may reach in.
      if (
        away > 90 &&
        !sees(
          sphere.set(centre.set(trees[i]!, trees[i + 1]! + tall / 2, trees[i + 2]!), tall * 0.7),
        )
      )
        continue;
      const level = levels[n]!;
      if ((level.count + 1) * 4 > level.places.array.length) continue;
      level.places.array.set([trees[i]!, trees[i + 1]!, trees[i + 2]!, tall], level.count * 4);
      level.count++;
    }
    for (const kind of this.kinds)
      for (const level of kind) {
        level.mesh.visible = level.count > 0;
        (level.mesh.geometry as InstancedBufferGeometry).instanceCount = level.count;
        level.places.clearUpdateRanges();
        level.places.addUpdateRange(0, level.count * 4);
        level.places.needsUpdate = true;
      }
  }
}
const sphere = new Sphere();
const centre = new Vector3();

/** A tree one metre tall: a trunk, and sprays of needles that hang from it in rounds. */
function treeGeometry(larch: boolean, detail: 0 | 1 | 2): InstancedBufferGeometry {
  if (detail > 0) return treeCards(larch, detail === 1 ? 4 : 2);
  const next = seeded(larch ? 5 : 9);
  const points: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colours: number[] = [];
  const index: number[] = [];
  const reach = (up: number): number => {
    const t = (up - 0.06) / 0.94;
    return larch
      ? 0.17 * (1 - t) ** 0.8 * Math.min(1, t * 7 + 0.35)
      : 0.2 * (1 - t ** 1.7) ** 0.8 * Math.min(1, t * 5 + 0.45);
  };
  const trunk = 6;
  for (let i = 0; i <= trunk; i++) {
    const a = (i / trunk) * Math.PI * 2;
    for (const [y, r] of [
      [-0.02, 0.016],
      [0.9, 0.003],
    ] as const) {
      points.push(Math.cos(a) * r, y, Math.sin(a) * r);
      normals.push(Math.cos(a), 0, Math.sin(a));
      uvs.push(0, 0);
      colours.push(1, 0.5, 0);
    }
    if (i < trunk) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const rounds = 19;
  const around = 9;
  for (let r = 0; r < rounds; r++) {
    const up = 0.08 + ((r + 0.2) / rounds) * 0.93;
    for (let b = 0; b < around; b++) {
      const a = ((b + (r % 2) * 0.5 + next() * 0.45) / around) * Math.PI * 2;
      const long = reach(up) * (0.78 + next() * 0.45);
      if (long < 0.008) continue;
      const wide = long * 0.42;
      const rise = (larch ? 0.16 : 0.3) * long * (0.4 + up) + next() * 0.01;
      const drop = (larch ? 0.34 : 0.22) * long;
      const at = up + (next() - 0.5) * (0.5 / rounds);
      const out = [Math.cos(a), Math.sin(a)] as const;
      const side = [-out[1], out[0]] as const;
      const start = points.length / 3;
      const steps = 2;
      const roll = (next() - 0.5) * 0.7;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const y = at + rise * Math.sin(t * Math.PI * 0.5) - drop * t * t;
        for (const w of [-1, 1]) {
          const half = (w * wide) / 2;
          points.push(
            out[0] * long * t + side[0] * half,
            y + half * roll - Math.abs(half) * 0.25,
            out[1] * long * t + side[1] * half,
          );
          const n = new Vector3(
            out[0] * (0.35 + t * 0.5) + side[0] * w * 0.25,
            0.75,
            out[1] * (0.35 + t * 0.5) + side[1] * w * 0.25,
          ).normalize();
          normals.push(n.x, n.y, n.z);
          uvs.push((w + 1) / 2, t);
          colours.push(0, 0.25 + t * 0.75, 0);
        }
      }
      for (let s = 0; s < steps; s++) {
        const i = start + s * 2;
        index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
      }
    }
  }
  // Upright cards fill the crown, so that sky never shows through the whole tree.
  const cards = 4;
  for (let c = 0; c < cards; c++) {
    const a = (c / cards) * Math.PI;
    const start = points.length / 3;
    const rows = 5;
    for (let s = 0; s <= rows; s++) {
      const up = 0.08 + (s / rows) * 0.92;
      const half = reach(up) * 0.8;
      for (const w of [-1, 1]) {
        points.push(Math.cos(a) * half * w, up, Math.sin(a) * half * w);
        normals.push(Math.cos(a) * w * 0.6, 0.6, Math.sin(a) * w * 0.6);
        uvs.push(0.5 + w * 0.42, (s * 0.9) % 1.8 > 0.9 ? 1.8 - ((s * 0.9) % 1.8) : (s * 0.9) % 1.8);
        colours.push(0, 0.42, 0);
      }
    }
    for (let s = 0; s < rows; s++) {
      const i = start + s * 2;
      index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    }
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  g.setIndex(index);
  return g;
}

const crown = (larch: boolean, up: number): number => {
  const t = Math.max((up - 0.06) / 0.94, 0);
  return larch
    ? 0.17 * (1 - t) ** 0.8 * Math.min(1, t * 7 + 0.35)
    : 0.2 * (1 - t ** 1.7) ** 0.8 * Math.min(1, t * 5 + 0.45);
};

/** Upright pictures of a whole tree, crossed. */
function treeCards(larch: boolean, cards: number): InstancedBufferGeometry {
  const points: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colours: number[] = [];
  const index: number[] = [];
  const half = larch ? 0.21 : 0.25;
  for (let c = 0; c < cards; c++) {
    const a = (c / cards) * Math.PI;
    const start = points.length / 3;
    for (const [w, up] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ] as const) {
      points.push(Math.cos(a) * half * w, up, Math.sin(a) * half * w);
      // Lit as the round crown it stands for.
      const n = new Vector3(Math.cos(a) * w, 0.45 + up * 0.4, Math.sin(a) * w).normalize();
      normals.push(n.x, n.y, n.z);
      uvs.push((w + 1) / 2, up);
      colours.push(0, 0.55 + up * 0.45, 0);
    }
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  g.setIndex(index);
  return g;
}

/** Two whole trees, drawn once: boughs in rounds from the back to the front, darker where they hang under others. */
function treePicture(larch: boolean): CanvasTexture {
  const wide = 512;
  const tall = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = wide * 2;
  canvas.height = tall;
  const c = canvas.getContext('2d')!;
  c.lineCap = 'round';
  for (const which of [0, 1]) {
    const next = seeded((larch ? 60 : 40) + which);
    const middle = wide * (which + 0.5);
    const scale = wide / 2 / (larch ? 0.21 : 0.25);
    c.strokeStyle = 'rgb(40 40 150)';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(middle, tall);
    c.lineTo(middle, tall * 0.08);
    c.stroke();
    for (const depth of [0, 0.5, 1])
      for (let round = 0; round < 25; round++) {
        const up = 0.07 + ((round + depth * 0.4) / 25) * 0.92;
        const reach = crown(larch, up) * scale * (0.8 + next() * 0.45);
        for (let b = 0; b < 6; b++) {
          const out = (b / 5) * 2 - 1 + (next() - 0.5) * 0.35;
          const long = reach * out * (1 - depth * 0.28);
          const y = tall * (1 - up) + (next() - 0.5) * 16;
          const drop = (larch ? 0.3 : 0.16) * Math.abs(long) + 10 + depth * 12;
          const steps = Math.max(Math.round(Math.abs(long) / 5), 5);
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = middle + long * t;
            const at = y - Math.sin(t * 2.2) * 9 + drop * t * t;
            for (let n = 0; n < 3; n++) {
              const shade = Math.round(
                (48 + depth * 62 + next() * 62) * (0.6 + 0.4 * t) * (larch ? 1.1 : 1),
              );
              c.strokeStyle = `rgb(${shade} ${shade} ${shade})`;
              c.lineWidth = 2.4;
              const a = 0.5 + next() * 2.1;
              const l = (larch ? 11 : 15) * (0.6 + next() * 0.8);
              c.beginPath();
              c.moveTo(x, at);
              c.lineTo(x + Math.cos(a) * l, at + Math.sin(a) * l);
              c.stroke();
            }
          }
        }
      }
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 4;
  return t;
}

/** One spray of needles, drawn once: a twig with side twigs, and needles on all of them. */
function sprayPicture(seed: number, soft: boolean): CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  const next = seeded(seed);
  c.lineCap = 'round';
  const needles = (x: number, y: number, a: number, long: number): void => {
    const count = Math.round(long / (soft ? 3.4 : 2.1));
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const px = x + Math.cos(a) * long * t;
      const py = y + Math.sin(a) * long * t;
      for (const s of [-1, 1]) {
        const shade = Math.round(95 + next() * 130);
        c.strokeStyle = `rgb(${shade} ${shade} ${shade})`;
        c.lineWidth = soft ? 2.2 : 2.6;
        const b = a + s * (0.5 + next() * 0.6);
        const l = (soft ? 15 : 21) * (0.6 + next() * 0.6);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l);
        c.stroke();
      }
    }
  };
  const main = size * 0.9;
  needles(size / 2, size, -Math.PI / 2, main);
  for (let i = 0; i < 17; i++) {
    const t = 0.03 + (i / 17) * 0.9;
    for (const s of [-1, 1]) {
      const long = size * 0.42 * (1 - t * 0.78) * (0.75 + next() * 0.4);
      needles(size / 2, size - main * t, -Math.PI / 2 + s * (0.95 + next() * 0.25), long);
    }
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 4;
  return t;
}
