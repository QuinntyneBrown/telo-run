// Hair as ribbons of strands that grow from the scalp in a runner's file. Each ribbon starts at its own root, follows the way the
// hair lies round the head, and ends at its own length, so that the outline is broken and the hairline is single hairs.
import type { Skeleton, SkinnedMesh } from 'three/webgpu';
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  Vector3,
} from 'three/webgpu';
import { seeded } from '../place/seeded';

/** How a runner's hair is cut (tools/blender/runners/cast.py), with what only strands need. */
export interface Groom {
  readonly curl: number;
  readonly pulled: boolean;
  readonly lean: number;
  readonly beard: boolean;
  /** Most ribbons to grow. */
  readonly most: number;
}

/** Metres of hair that a full mark stands for (tools/blender/runners/hair.py). */
const LONGEST = 0.08;
/** A head's own roundness, in metres. Hair that lies flat follows it. */
const ROUND = 0.088;
/** Drawn ribbons side by side in the picture. */
export const RIBBONS = 8;

type Triple = [number, number, number];
const scaled = (a: Triple, s: number): Triple => [a[0] * s, a[1] * s, a[2] * s];
const plus = (a: Triple, b: Triple, s = 1): Triple => [
  a[0] + b[0] * s,
  a[1] + b[1] * s,
  a[2] + b[2] * s,
];
const cross = (a: Triple, b: Triple): Triple => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Triple): Triple => scaled(a, 1 / (Math.hypot(...a) || 1));

/** How long the strands of one ribbon are, in metres, by the length marked at its root and how far inside the hairline it is. */
export function ribbonLength(marked: number, inside: number, pulled: boolean): number {
  // Hair that is tied back is long: the mark is only how high it stands.
  const whole = pulled ? 0.045 : marked;
  return whole * (0.35 + 0.65 * Math.min(inside * 2.2, 1));
}

interface Ribbon {
  readonly parts: number;
  /** Units of the mesh in one metre. */
  readonly metres: number;
  /** Everything below goes by how far along the ribbon a point is, from 0 to 1, and is in metres. */
  readonly place: (t: number) => Triple;
  readonly outward: (at: Triple, t: number) => Triple;
  readonly width: (t: number) => number;
  readonly mark: (t: number) => readonly [number, number, number, number];
  readonly bones: (t: number) => { joints: readonly number[]; weights: readonly number[] };
  /** How far it is turned about its own length, in radians. */
  readonly tilt: number;
  /** Which of the drawn ribbons it shows. */
  readonly drawn: number;
  /** How much its light follows its own way instead of the head's. */
  readonly turned?: number;
}

/** Collects ribbons into one mesh. */
class Ribbons {
  private readonly points: number[] = [];
  private readonly normals: number[] = [];
  private readonly along: number[] = [];
  private readonly uvs: number[] = [];
  private readonly colours: number[] = [];
  private readonly joints: number[] = [];
  private readonly weights: number[] = [];
  private readonly index: number[] = [];

  add(r: Ribbon): void {
    const first = this.points.length / 3;
    for (let k = 0; k <= r.parts; k++) {
      const t = k / r.parts;
      const here = r.place(t);
      const normal = r.outward(here, t);
      const ahead = unit(plus(r.place(t + 0.04), r.place(Math.max(t - 0.04, 0)), -1));
      const flat = unit(
        plus(scaled(unit(cross(normal, ahead)), Math.cos(r.tilt)), normal, Math.sin(r.tilt)),
      );
      const half = r.width(t) / 2;
      const { joints, weights } = r.bones(t);
      for (const w of [-1, 1]) {
        this.points.push(...scaled(plus(here, flat, half * w), r.metres));
        this.normals.push(...unit(plus(plus(normal, ahead, r.turned ?? 0), flat, w * 0.3)));
        this.along.push(...ahead, 1);
        this.uvs.push(r.drawn + (0.04 + 0.92 * ((w + 1) / 2)) / RIBBONS, t);
        this.colours.push(...r.mark(t));
        this.joints.push(...joints);
        this.weights.push(...weights);
      }
      if (k < r.parts) {
        const a = first + k * 2;
        this.index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    const put = (name: string, values: number[], size: number): void => {
      g.setAttribute(name, new BufferAttribute(new Float32Array(values), size));
    };
    put('position', this.points, 3);
    put('normal', this.normals, 3);
    put('tangent', this.along, 4);
    put('uv', this.uvs, 2);
    put('color', this.colours, 4);
    put('skinWeight', this.weights, 4);
    g.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(this.joints), 4));
    g.setIndex(this.index);
    return g;
  }
}

/** One mesh with every ribbon, on the bones of the scalp it grows from. */
export function growRibbons(scalp: SkinnedMesh, groom: Groom, seed: number): BufferGeometry {
  const from = scalp.geometry;
  const next = seeded(seed);
  const at = from.getAttribute('position');
  const out = from.getAttribute('normal');
  const way = from.getAttribute('tangent');
  const marks = from.getAttribute('color');
  const bones = from.getAttribute('skinIndex');
  const weights = from.getAttribute('skinWeight');
  const faces = from.getIndex()!;
  // Positions are parts of one box, which the bones' inverse matrices undo.
  const e = scalp.skeleton.boneInverses[0]!.elements;
  const metres = 1 / Math.hypot(e[0], e[1], e[2]);
  const read = (a: typeof at, i: number): Triple => [a.getX(i), a.getY(i), a.getZ(i)];

  const sizes: number[] = [];
  let whole = 0;
  for (let f = 0; f < faces.count; f += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => read(at, faces.getX(f + k))) as [Triple, Triple, Triple];
    const grows = [0, 1, 2].reduce((sum, k) => sum + marks.getY(faces.getX(f + k)), 0) / 3;
    whole +=
      (Math.hypot(...cross(plus(b, a, -1), plus(c, a, -1))) / 2) * (0.15 + Math.min(grows * 2, 1));
    sizes.push(whole);
  }
  const curly = groom.curl > 0.8;
  const parts = curly ? 11 : groom.pulled ? 4 : 3;
  const made = new Ribbons();
  let grownSoFar = 0;
  // Near a hairline most roots are passed over, so more are tried than grow.
  for (let r = 0; r < groom.most * 3 && grownSoFar < groom.most; r++) {
    const pick = next() * whole;
    let low = 0;
    let high = sizes.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sizes[middle]! < pick) low = middle + 1;
      else high = middle;
    }
    const corners = [0, 1, 2].map((k) => faces.getX(low * 3 + k));
    let u = next();
    let v = next();
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    const blend = [1 - u - v, u, v];
    const mixed = (a: typeof at): Triple =>
      corners.reduce<Triple>((sum, c, k) => plus(sum, read(a, c), blend[k]), [0, 0, 0]);
    const mark = mixed(marks as typeof at);
    const inside = mark[1];
    // The nearer the hairline, the fewer grow.
    if (
      inside < (groom.beard ? 0.16 : 0.15) ||
      next() > (inside - 0.04) * (groom.beard ? 2.6 : 3.2)
    )
      continue;
    grownSoFar++;
    const stray = next() < (groom.pulled ? 0.035 : 0.06);
    const marked = mark[0] * LONGEST;
    const long =
      ribbonLength(marked, inside, groom.pulled) * (0.62 + 0.6 * next()) * (stray ? 1.25 : 1);
    const normal = unit(mixed(out));
    const lies = unit(mixed(way as typeof at));
    const side = unit(cross(normal, lies));
    const turn = (next() - 0.5) * (curly ? 2.6 : groom.pulled ? 0.22 : groom.beard ? 1.3 : 0.8);
    const flow = unit(plus(scaled(lies, Math.cos(turn)), side, Math.sin(turn)));
    const across = unit(cross(normal, flow));
    const lean = groom.pulled
      ? stray
        ? 0.96
        : 0.998
      : Math.min(groom.lean * (stray ? 0.75 : 0.88 + next() * 0.24), 0.98);
    const rise = Math.sqrt(1 - lean * lean);
    const lift = groom.pulled
      ? 0.0008 + marked * (0.2 + next() * 0.5) * Math.min(inside * 1.6, 1)
      : 0.0003;
    const root = mixed(at);
    const nearest = corners[blend.indexOf(Math.max(...blend))]!;
    // Thin at the hairline and for strays, broad where hair lies in locks.
    const width =
      (stray ? 0.0011 : groom.pulled ? 0.0042 : curly ? 0.0028 : groom.beard ? 0.0012 : 0.0034) *
      (0.12 + 0.88 * Math.min(inside * 1.8, 1)) *
      (0.75 + next() * 0.5);
    const shade = next();
    const drawn = Math.floor(next() * RIBBONS) / RIBBONS;
    const coil = curly ? Math.min(long * 0.17, 0.0052) * Math.min(groom.curl, 1.5) : 0;
    const phase = next() * 6.283;
    const coils = (curly ? 1.5 + next() * 0.9 + long * 14 : 0) * 6.283;
    const wave = groom.pulled ? 0.0006 : long * 0.07 * (0.4 + groom.curl);
    const tilt = groom.pulled ? (next() - 0.5) * 0.7 : (next() - 0.5) * 2.4;
    const place = (t: number): Triple => {
      const s = long * t * (curly ? 0.8 : 1);
      const flat = s * lean;
      const falls = (flat * flat) / (2 * ROUND);
      const up = s * rise * (1 - 0.35 * t * lean) + lift - falls;
      let p = plus(scaled(flow, flat), normal, up);
      const a = phase + coils * t;
      const grown = Math.min(t * 3, 1);
      p = plus(p, across, curly ? Math.cos(a) * coil * grown : Math.sin(a + t * 4) * wave * t);
      p = plus(p, normal, curly ? Math.sin(a) * coil * grown : 0);
      // Loose hair gives in to its own weight.
      if (!groom.pulled) p[1] -= s * s * 2.2 * t;
      return p;
    };
    const joints = [0, 1, 2, 3].map((c) => bones.getComponent(nearest, c));
    const shares = [0, 1, 2, 3].map((c) => weights.getComponent(nearest, c));
    const rooted = scaled(root, 1 / metres);
    made.add({
      parts,
      metres,
      place: (t) => plus(rooted, place(t)),
      outward: () => normal,
      width: (t) => width * (1 - 0.35 * t * t) * Math.min(1, 0.25 + inside + t * 3),
      tilt,
      drawn,
      mark: (t) => [t, shade, Math.min(inside * 2, 1), stray ? 1 : 0],
      bones: () => ({ joints, weights: shares }),
      turned: groom.pulled ? 0 : 0.35,
    });
  }
  return made.build();
}

/** What a tail is: loose and streaming, or three thick strands laid over each other. */
export type TailShape = 'loose' | 'braid';

/** A ponytail or a braid as ribbons, on the chain of bones that swings it. Strands leave the tie together and end apart. */
export function growTail(
  skeleton: Skeleton,
  shape: TailShape,
  seed: number,
): BufferGeometry | null {
  const chain = skeleton.bones.flatMap((b, i) => (/^Tail\d+$/.test(b.name) ? [i] : []));
  if (chain.length < 2) return null;
  const next = seeded(seed);
  const e = skeleton.boneInverses[0]!.elements;
  const metres = 1 / Math.hypot(e[0], e[1], e[2]);
  const line = chain.map((i): Triple => {
    const at = new Vector3().setFromMatrixPosition(skeleton.boneInverses[i]!.clone().invert());
    return [at.x / metres, at.y / metres, at.z / metres];
  });
  const last = line.length - 1;
  line.push(plus(line[last]!, plus(line[last]!, line[last - 1]!, -1)));
  // The strands come out of the hair on the head, not out of the air behind it.
  const root = plus(line[0]!, [0, 0.006, -(shape === 'braid' ? 0.045 : 0.022)]);
  line.unshift(root);
  const spans = line.length - 1;
  const long = line.slice(1).reduce((sum, p, i) => sum + Math.hypot(...plus(p, line[i]!, -1)), 0);
  const braid = shape === 'braid';
  const parts = braid ? 26 : 14;
  const middle = (t: number): Triple => {
    const at = Math.min(t, 1.06) * spans;
    const i = Math.min(Math.floor(at), spans - 1);
    return plus(line[i]!, plus(line[i + 1]!, line[i]!, -1), at - i);
  };
  const made = new Ribbons();
  for (let r = 0; r < (braid ? 660 : 900); r++) {
    const round = next() * 6.283;
    const out = Math.sqrt(next());
    const lock = Math.floor(next() * 3);
    const end = braid ? 0.9 + next() * 0.1 : 0.55 + 0.47 * Math.sqrt(next());
    const width = (braid ? 0.0026 : 0.0036) * (0.7 + next() * 0.6);
    const shade = next();
    const drawn = Math.floor(next() * RIBBONS) / RIBBONS;
    const wander = (next() - 0.5) * 0.012;
    const wave = next() * 6.283;
    const place = (t: number): Triple => {
      const at = middle(t);
      // Narrow in the tie, fullest at a third of its length, thin at the end.
      const full = 0.35 + 0.65 * Math.min(t * 5, 1);
      if (!braid) {
        const wide = 0.021 * full * (1 - 0.62 * t * t);
        return plus(at, [
          Math.cos(round) * out * wide + Math.sin(wave + t * 6) * wander * t,
          0,
          Math.sin(round) * out * wide * 0.8 + Math.cos(wave + t * 5) * wander * t,
        ]);
      }
      const thick = 0.0088 * full * (1 - 0.45 * t);
      const a = ((t * long) / 0.062 + lock / 3) * 6.283;
      const loose = Math.max(t - 0.88, 0) * 6;
      return plus(at, [
        Math.sin(a) * thick * 1.15 * (1 - loose * 0.6) +
          Math.cos(round) * out * thick * (0.95 + loose),
        0,
        Math.sin(2 * a) * thick * 0.62 + Math.sin(round) * out * thick * 0.85,
      ]);
    };
    const tilt = next() * 3.14;
    made.add({
      parts,
      metres,
      place: (k) => place(k * end),
      outward: (p, k) => unit(plus(p, middle(k * end), -1)),
      width: (k) => width * (1 - 0.5 * k ** 4),
      tilt,
      drawn,
      mark: (k) => [0.25 + 0.75 * Math.min(k * 2 + out * 0.6, 1), shade, 1, 0],
      // Three bones share every point, so that the tail bends in curves and not at joints.
      bones: (k) => {
        const at = Math.max(k * end * spans - 1.5, 0);
        const near = Math.min(Math.round(at), chain.length - 1);
        const off = Math.min(at - near, 0.5);
        const bone = (i: number): number => chain[Math.min(Math.max(i, 0), chain.length - 1)]!;
        return {
          joints: [bone(near - 1), bone(near), bone(near + 1), 0],
          weights: [(0.5 - off) ** 2 / 2, 0.75 - off * off, (0.5 + off) ** 2 / 2, 0],
        };
      },
    });
  }
  return made.build();
}

/** Ribbons side by side: a few strands each, their own thickness, shade and end. Red is shade, alpha is where a strand is. */
let drawn: DataTexture | null = null;
export function ribbonPicture(): DataTexture {
  if (drawn) return drawn;
  const wide = 64;
  const tall = 128;
  const row = wide * RIBBONS;
  const data = new Uint8Array(row * tall * 4);
  const next = seeded(31);
  for (let r = 0; r < RIBBONS; r++) {
    for (let y = 0; y < tall; y++)
      for (let x = 0; x < wide; x++) data[(y * row + r * wide + x) * 4] = 128;
    for (let s = 0; s < 9; s++) {
      const middle = wide * (0.1 + 0.8 * next());
      const thick = 2.6 + next() * 3.2;
      const end = 0.62 + next() * 0.38;
      const sway = (next() - 0.5) * 16;
      const bend = next() * 6.283;
      const shade = 70 + next() * 185;
      for (let y = 0; y < tall * end; y++) {
        const t = y / tall;
        const x0 = middle + sway * t * t + Math.sin(bend + t * 5) * 2;
        const half = (thick / 2) * Math.min(1, ((end - t) / end) * 2.2 + 0.12);
        for (
          let x = Math.max(0, Math.floor(x0 - half - 1));
          x < Math.min(wide, x0 + half + 1);
          x++
        ) {
          const cover = Math.min(Math.max(half + 0.5 - Math.abs(x + 0.5 - x0), 0), 1);
          const i = (y * row + r * wide + x) * 4;
          if (cover * 255 < data[i + 3]! * 0.7) continue;
          data[i] = shade * (1 - (0.35 * Math.abs(x + 0.5 - x0)) / (half + 0.5));
          data[i + 3] = Math.max(data[i + 3]!, cover * 255);
        }
      }
    }
  }
  drawn = new DataTexture(data, row, tall, RGBAFormat);
  drawn.wrapS = drawn.wrapT = RepeatWrapping;
  drawn.magFilter = LinearFilter;
  drawn.minFilter = LinearMipmapLinearFilter;
  drawn.generateMipmaps = true;
  drawn.anisotropy = 8;
  drawn.needsUpdate = true;
  return drawn;
}
