// How a mountain tree grows: a stem with boughs, each its own length, angle and droop. The near tree is built from them
// and the far pictures are drawn from them, so a tree keeps its character as you come closer.
import {
  BufferAttribute,
  CanvasTexture,
  InstancedBufferGeometry,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  Vector3,
} from 'three/webgpu';
import { seeded } from './seeded';

export interface Bough {
  /** Height on the stem, from 0 to 1. */
  readonly up: number;
  /** Direction round the stem, in radians. */
  readonly round: number;
  /** In tree heights. */
  readonly long: number;
  readonly wide: number;
  /** How far the tip ends above or below its root, as a share of the length. */
  readonly rise: number;
  readonly tint: number;
  /** Which of the two drawn boughs. */
  readonly drawn: 0 | 1;
}

/** Half the width of the picture of a whole tree, in tree heights. */
export const HALF = 0.27;
export const DRAWN_TREES = 4;

/** How far the crown reaches at a height: a larch is a loose cone, an arolla pine a broad column with a round top. */
function reach(larch: boolean, up: number, form: number): number {
  const t = Math.min(Math.max((up - 0.07) / 0.93, 0), 1);
  return larch
    ? (0.16 + form * 0.05) * (1 - t) ** (0.75 + form * 0.3) * Math.min(1, t * 4 + 0.5) + 0.012
    : (0.15 + form * 0.05) * (1 - t ** (2.1 - form * 0.7)) ** 0.8 * Math.min(1, t * 3 + 0.55) +
        0.015;
}

export function boughs(larch: boolean, seed: number): readonly Bough[] {
  const next = seeded((larch ? 900 : 300) + seed);
  const form = next();
  // A heavier side, as wind and neighbours leave it, and a few heights where boughs have broken off.
  const heavy = next() * 6.283;
  const broken = Array.from({ length: 3 }, () => ({
    up: 0.15 + next() * 0.65,
    round: next() * 6.283,
  }));
  const made: Bough[] = [];
  const many = larch ? 92 : 84;
  let round = next() * 6.283;
  for (let i = 0; i < many; i++) {
    const up = 0.09 + ((i + next() * 0.9) / many) ** 0.92 * 0.885;
    round += 2.4 + (next() - 0.5) * 0.9;
    const gone = broken.some((b) => Math.abs(b.up - up) < 0.06 && Math.cos(b.round - round) > 0.35);
    const long =
      reach(larch, up, form) *
      (0.68 + next() ** 1.6 * 0.72) *
      (1 + 0.2 * Math.cos(round - heavy)) *
      (gone ? 0.35 : 1);
    made.push({
      up,
      round,
      long: Math.min(long, HALF * 0.98),
      wide: larch ? 0.045 + long * 0.42 : 0.055 + long * 0.5,
      rise: larch
        ? -0.34 + up * 0.5 + (next() - 0.5) * 0.3
        : -0.22 + up * 0.75 + (next() - 0.5) * 0.3,
      tint: next(),
      drawn: next() < 0.5 ? 0 : 1,
    });
  }
  return made;
}

/** The near tree: every bough is two bent cards, one lying and one hanging, on a round stem. */
export function treeShape(larch: boolean): InstancedBufferGeometry {
  const points: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colours: number[] = [];
  const index: number[] = [];
  const add = (p: Vector3, n: Vector3, u: number, v: number, tint: number, deep: number): void => {
    points.push(p.x, p.y, p.z);
    normals.push(n.x, n.y, n.z);
    uvs.push(u, v);
    colours.push(tint, deep, 0);
  };
  const up = new Vector3(0, 1, 0);
  for (const b of boughs(larch, 1)) {
    const out = new Vector3(Math.cos(b.round), 0, Math.sin(b.round));
    const across = new Vector3(-out.z, 0, out.x);
    const sag = larch ? -0.1 : -0.13;
    for (const hanging of [false, true]) {
      const side = hanging
        ? up.clone().addScaledVector(out, -b.rise).normalize()
        : across
            .clone()
            .addScaledVector(up, (b.tint - 0.5) * 0.9)
            .normalize();
      const half = (hanging ? 0.36 : 0.5) * b.wide;
      const start = points.length / 3;
      for (const t of [0, 0.5, 1]) {
        const middle = out
          .clone()
          .multiplyScalar(b.long * t)
          .addScaledVector(up, b.up + b.long * (b.rise * t + sag * Math.sin(t * Math.PI)));
        for (const w of [-1, 1]) {
          // Lit as part of a full, round crown.
          const n = out
            .clone()
            .multiplyScalar(0.75)
            .addScaledVector(up, 0.55)
            .addScaledVector(side, w * 0.35)
            .normalize();
          const deep = (0.34 + 0.66 * t) * (0.72 + 0.28 * b.up);
          add(
            middle.clone().addScaledVector(side, half * w),
            n,
            t,
            (b.drawn + (w + 1) / 2) / 2,
            b.tint,
            deep,
          );
        }
      }
      for (const k of [0, 2])
        index.push(
          start + k,
          start + k + 2,
          start + k + 1,
          start + k + 1,
          start + k + 2,
          start + k + 3,
        );
    }
  }
  const sides = 6;
  const start = points.length / 3;
  for (const high of [0, 1])
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * 6.283;
      const n = new Vector3(Math.cos(a), 0, Math.sin(a));
      const thick = high ? 0.002 : 0.017;
      // The stem is painted in the corner of the picture of the boughs.
      add(
        n
          .clone()
          .multiplyScalar(thick)
          .addScaledVector(up, high * 0.97),
        n,
        0.004,
        0.25,
        0.5,
        0.6,
      );
    }
  for (let i = 0; i < sides; i++) {
    const a = start + i;
    const b = a + sides + 1;
    index.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return shape(points, normals, uvs, colours, index);
}

/** Upright pictures of a whole tree, crossed. */
export function treeCards(cards: number): InstancedBufferGeometry {
  const points: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colours: number[] = [];
  const index: number[] = [];
  for (let c = 0; c < cards; c++) {
    const a = (c / cards) * Math.PI;
    const start = points.length / 3;
    for (const [w, up] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ] as const) {
      points.push(Math.cos(a) * HALF * w, up, Math.sin(a) * HALF * w);
      const n = new Vector3(Math.cos(a) * w, 0.45 + up * 0.4, Math.sin(a) * w).normalize();
      normals.push(n.x, n.y, n.z);
      uvs.push((w + 1) / 2, up);
      colours.push(0.5, 0.62 + up * 0.38, 0);
    }
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  return shape(points, normals, uvs, colours, index);
}

function shape(
  points: number[],
  normals: number[],
  uvs: number[],
  colours: number[],
  index: number[],
): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  g.setIndex(index);
  return g;
}

const LONG = 512;
const WIDE = 256;

/** Two boughs, one above the other, from the stem at the left to the tip. Grey is needle, blue is bark. */
function boughCanvas(larch: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = LONG;
  canvas.height = WIDE * 2;
  const c = canvas.getContext('2d')!;
  c.lineCap = 'round';
  const line = (
    x: number,
    y: number,
    x2: number,
    y2: number,
    wide: number,
    colour: string,
  ): void => {
    c.strokeStyle = colour;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
  };
  for (const which of [0, 1]) {
    const next = seeded((larch ? 70 : 50) + which);
    const middle = WIDE * (which + 0.5);
    const bark = 'rgb(46 46 150)';
    const twigs: { x: number; y: number; a: number; l: number }[] = [];
    for (let i = 0; i < (larch ? 30 : 26); i++) {
      const t = 0.1 + (i / 30) * 0.9;
      const way = i % 2 ? 1 : -1;
      const l = (larch ? 104 : 96) * (1 - t * 0.72) * (0.55 + next() * 0.6) * Math.min(1, t * 3);
      twigs.push({
        x: t * (LONG - 60),
        y: middle + Math.sin(t * 5 + which) * 6,
        a: way * (0.55 + next() * 0.5),
        l,
      });
    }
    twigs.push({ x: LONG - 90, y: middle, a: 0, l: 62 });
    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      const at = (s: number): number => middle + Math.sin(s * 5 + which) * 6;
      line(t * (LONG - 80), at(t), (t + 1 / 24) * (LONG - 80), at(t + 1 / 24), 9 - t * 6, bark);
    }
    for (const layer of [0, 1, 2])
      for (const twig of twigs) {
        const ex = Math.cos(twig.a) * twig.l;
        const ey = Math.sin(twig.a) * twig.l;
        if (layer === 0) line(twig.x, twig.y, twig.x + ex, twig.y + ey, 2.6, bark);
        // Larch needles stand in small, separate tufts; pine needles are long and close.
        const tufts = Math.max(Math.round(twig.l / (larch ? 8 : 6)), 3);
        for (let k = 1; k <= tufts; k++) {
          const t = k / tufts;
          const x = twig.x + ex * t + (next() - 0.5) * 5;
          const y = twig.y + ey * t + (next() - 0.5) * 5;
          const light = (70 + layer * 44 + next() * 44) * (0.72 + 0.28 * t);
          for (let n = 0; n < (larch ? 6 : 6); n++) {
            const a = larch ? next() * 6.283 : twig.a + (next() - 0.5) * 2.5;
            const l = (larch ? 9 : 17) * (0.65 + next() * 0.6);
            const s = Math.round(light + next() * 26);
            line(
              x,
              y,
              x + Math.cos(a) * l,
              y + Math.sin(a) * l,
              larch ? 2.5 : 2.3,
              `rgb(${s} ${s} ${s})`,
            );
          }
        }
      }
    c.fillStyle = bark;
    c.fillRect(0, middle - 12, 7, 24);
  }
  return canvas;
}

function asTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 4;
  return t;
}

export function boughPicture(larch: boolean): CanvasTexture {
  return asTexture(boughCanvas(larch));
}

/** Whole trees side by side, each laid out of its own boughs from the back to the front, darker at the back. */
export function treePicture(larch: boolean): CanvasTexture {
  const bough = boughCanvas(larch);
  const shades = Array.from({ length: 8 }, (_, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = LONG;
    canvas.height = WIDE * 2;
    const c = canvas.getContext('2d')!;
    c.drawImage(bough, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = `rgb(0 0 0 / ${0.66 * (1 - i / 7)})`;
    c.fillRect(0, 0, LONG, WIDE * 2);
    return canvas;
  });
  const wide = 512;
  const tall = 948;
  const canvas = document.createElement('canvas');
  canvas.width = wide * DRAWN_TREES;
  canvas.height = tall;
  const c = canvas.getContext('2d')!;
  for (let tree = 0; tree < DRAWN_TREES; tree++) {
    const middle = wide * (tree + 0.5);
    const next = seeded(700 + tree);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = 'rgb(40 40 140)';
    c.beginPath();
    c.moveTo(middle - 15, tall);
    c.lineTo(middle - 2, tall * 0.05);
    c.lineTo(middle + 2, tall * 0.05);
    c.lineTo(middle + 15, tall);
    c.fill();
    for (const b of [...boughs(larch, 1 + tree)].sort(
      (p, q) => Math.sin(p.round) - Math.sin(q.round),
    )) {
      const front = Math.sin(b.round);
      const x = Math.cos(b.round) * b.long * tall;
      // Seen from a little above the ground, a bough towards you hangs lower in the picture.
      const y = -(b.rise * b.long - front * b.long * 0.18) * tall;
      const size = Math.hypot(x, y);
      const along = Math.max(size, b.wide * tall * 0.5);
      const [ax, ay] = size > 1 ? [x / size, y / size] : [1, 0];
      const across = b.wide * tall * (0.62 + 0.3 * Math.abs(front));
      c.setTransform(
        (ax * along) / (LONG - 30),
        (ay * along) / (LONG - 30),
        (-ay * across) / WIDE,
        (ax * across) / WIDE,
        middle,
        tall * (1 - b.up),
      );
      const shade = Math.round(
        Math.min(Math.max(0.5 + front * 0.36 + (b.tint - 0.5) * 0.3 + next() * 0.1, 0), 1) * 7,
      );
      c.drawImage(shades[shade]!, 0, WIDE * b.drawn, LONG, WIDE, 0, -WIDE / 2, LONG, WIDE);
    }
  }
  return asTexture(canvas);
}
