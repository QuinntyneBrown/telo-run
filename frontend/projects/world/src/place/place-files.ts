// Reads the files of the place (tools/scenery/build_place.py) and answers where the ground is.
import type { Texture } from 'three/webgpu';
import {
  DataTexture,
  FloatType,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  NearestFilter,
  NoColorSpace,
  RedFormat,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  TextureLoader,
  UnsignedByteType,
  DataUtils,
} from 'three/webgpu';
import type { Course } from './course-path';

/** What place.json says. Places are metres east, north and above the sea, as in the course file. */
export interface PlaceFacts {
  readonly time: string;
  readonly sun: { readonly azimuth: number; readonly elevation: number };
  readonly from: number;
  readonly to: number;
  readonly centre: readonly [number, number, number];
  readonly ground: {
    west: number;
    south: number;
    wide: number;
    deep: number;
    base: number;
    step: number;
  };
  readonly land: {
    west: number;
    south: number;
    cell: number;
    wide: number;
    deep: number;
    base: number;
    step: number;
    photo: [number, number];
  };
  readonly horizon: { low: number; high: number };
  readonly far: {
    west: number;
    south: number;
    cell: number;
    base: number;
    step: number;
    points: number;
    sectors: number[];
  };
  readonly trees: number;
  readonly lakes: readonly {
    name: string;
    level: number;
    outline: readonly (readonly [number, number])[];
  }[];
  /** East, north, height, length, width, height to the ridge, and turn. */
  readonly houses: readonly (readonly [number, number, number, number, number, number, number])[];
  readonly path: readonly (readonly [number, number, number, number])[];
  readonly attribution: string;
}

/** One square grid of heights with what else is known at each point. */
export class HeightGrid {
  constructor(
    readonly west: number,
    readonly south: number,
    readonly cell: number,
    readonly wide: number,
    readonly deep: number,
    /** Metres above the scene's own level, row 0 in the south. */
    readonly heights: Float32Array,
  ) {}

  has(x: number, north: number): boolean {
    return (
      x >= this.west &&
      north >= this.south &&
      x < this.west + (this.wide - 1) * this.cell &&
      north < this.south + (this.deep - 1) * this.cell
    );
  }

  at(x: number, north: number): number {
    const u = Math.min(Math.max((x - this.west) / this.cell, 0), this.wide - 1.001);
    const v = Math.min(Math.max((north - this.south) / this.cell, 0), this.deep - 1.001);
    const c = Math.floor(u);
    const r = Math.floor(v);
    const i = r * this.wide + c;
    const z = this.heights;
    const near = z[i]! * (1 - u + c) + z[i + 1]! * (u - c);
    const next = z[i + this.wide]! * (1 - u + c) + z[i + this.wide + 1]! * (u - c);
    return near * (1 - v + r) + next * (v - r);
  }
}

/** Everything the layers draw from, moved so that the middle of the stretch is the scene's origin: east is x, south is z. */
export interface PlaceFiles {
  readonly facts: PlaceFacts;
  readonly origin: { readonly east: number; readonly north: number; readonly up: number };
  readonly course: Course;
  readonly ground: HeightGrid;
  readonly land: HeightGrid;
  /** Exact heights, for the vertex shader. */
  readonly groundHeights: DataTexture;
  readonly landHeights: DataTexture;
  /** Slope east, slope north, metres to the middle of the path (up to 16) and how much sun clears the mountains. */
  readonly groundMarks: DataTexture;
  readonly landMarks: DataTexture;
  /** How thick grass and alpenrose grow. */
  readonly plants: DataTexture;
  readonly growth: { grass: Uint8Array; rose: Uint8Array };
  readonly photo: Texture;
  readonly landPhoto: Texture;
  readonly horizon: Texture;
  readonly horizonLight: Texture;
  readonly sky: Texture;
  readonly gravel: Texture;
  readonly gravelNormal: Texture;
  readonly far: { points: Float32Array; index: Uint32Array; sectors: readonly number[] };
  /** East, height of the ground, south and height of the tree, four numbers each. */
  readonly trees: Float32Array;
  /** Metres above the scene's level, anywhere the fine or the wide ground reaches. */
  heightAt(x: number, z: number): number;
  metresFromPath(x: number, z: number): number;
}

async function unpack(address: string): Promise<Uint8Array> {
  const answer = await fetch(address);
  if (!answer.ok || !answer.body) throw new Error(`${answer.status} for ${address}`);
  const plain = answer.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(plain).arrayBuffer());
}

/** Rows kept as differences become numbers again. */
function rows(
  bytes: Uint8Array,
  start: number,
  wide: number,
  deep: number,
  two: boolean,
): Uint16Array {
  const count = wide * deep;
  const out = new Uint16Array(count);
  const mask = two ? 0xffff : 0xff;
  for (let r = 0; r < deep; r++)
    for (let c = 0; c < wide; c++) {
      const i = r * wide + c;
      const step = bytes[start + i]! + (two ? bytes[start + count + i]! * 256 : 0);
      const before = c > 0 ? out[i - 1]! : r > 0 ? out[i - wide]! : 0;
      out[i] = (before + step) & mask;
    }
  return out;
}

function table(data: Float32Array, wide: number, deep: number): DataTexture {
  const t = new DataTexture(data, wide, deep, RedFormat, FloatType);
  t.minFilter = t.magFilter = NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** Slopes and marks, smooth between points. */
function marks(grid: HeightGrid, away: Uint16Array | null, lit: Uint16Array): DataTexture {
  const { wide, deep, heights, cell } = grid;
  const data = new Uint16Array(wide * deep * 4);
  const half = DataUtils.toHalfFloat;
  for (let r = 0; r < deep; r++)
    for (let c = 0; c < wide; c++) {
      const i = r * wide + c;
      const east = heights[c < wide - 1 ? i + 1 : i]! - heights[c > 0 ? i - 1 : i]!;
      const north = heights[r < deep - 1 ? i + wide : i]! - heights[r > 0 ? i - wide : i]!;
      data.set(
        [
          half(east / (2 * cell)),
          half(north / (2 * cell)),
          half(away ? away[i]! / 15.9375 : 16),
          half(lit[i]! / 255),
        ],
        i * 4,
      );
    }
  const t = new DataTexture(data, wide, deep, RGBAFormat, HalfFloatType);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

const pictures = new TextureLoader();
async function picture(
  address: string,
  { srgb = false, repeat = false, mips = true } = {},
): Promise<Texture> {
  const t = await pictures.loadAsync(address);
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter;
  t.generateMipmaps = mips;
  t.anisotropy = 8;
  return t;
}

export async function loadPlace(folder: string): Promise<PlaceFiles> {
  const answer = await fetch(`${folder}/place.json`);
  if (!answer.ok) throw new Error(`${answer.status} for place.json`);
  const facts = (await answer.json()) as PlaceFacts;
  const [
    groundBytes,
    landBytes,
    plantBytes,
    treeBytes,
    farBytes,
    indexBytes,
    photo,
    landPhoto,
    horizon,
    horizonLight,
    sky,
    gravel,
    gravelNormal,
  ] = await Promise.all([
    unpack(`${folder}/ground.bin`),
    unpack(`${folder}/land.bin`),
    unpack(`${folder}/plants.bin`),
    unpack(`${folder}/trees.bin`),
    unpack(`${folder}/far.bin`),
    unpack(`${folder}/far-index.bin`),
    picture(`${folder}/ground.webp`, { srgb: true }),
    picture(`${folder}/land.webp`, { srgb: true }),
    picture(`${folder}/horizon.webp`),
    picture(`${folder}/horizon-light.webp`),
    picture(`${folder}/sky.webp`, { mips: false }),
    picture(`${folder}/gravel.webp`, { srgb: true, repeat: true }),
    picture(`${folder}/gravel-normal.webp`, { repeat: true }),
  ]);
  sky.wrapS = horizon.wrapS = horizonLight.wrapS = RepeatWrapping;
  const origin = {
    east: facts.centre[0],
    north: facts.centre[1],
    up: Math.round(facts.centre[2] - 10),
  };

  const g = facts.ground;
  const count = g.wide * g.deep;
  const groundRows = rows(groundBytes, 0, g.wide, g.deep, true);
  const ground = new HeightGrid(
    g.west - origin.east,
    g.south - origin.north,
    1,
    g.wide,
    g.deep,
    Float32Array.from(groundRows, (v) => v * g.step + g.base - origin.up),
  );
  const away = rows(groundBytes, count * 2, g.wide, g.deep, false);
  const lit = rows(groundBytes, count * 3, g.wide, g.deep, false);
  const l = facts.land;
  const landRows = rows(landBytes, 0, l.wide, l.deep, true);
  const land = new HeightGrid(
    l.west - origin.east,
    l.south - origin.north,
    l.cell,
    l.wide,
    l.deep,
    Float32Array.from(landRows, (v) => v * l.step + l.base - origin.up),
  );
  const landLit = rows(landBytes, l.wide * l.deep * 2, l.wide, l.deep, false);

  const grass = Uint8Array.from(rows(plantBytes, 0, g.wide, g.deep, false));
  const rose = Uint8Array.from(rows(plantBytes, count, g.wide, g.deep, false));
  const grown = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) grown.set([grass[i]!, rose[i]!, 0, 255], i * 4);
  const plants = new DataTexture(grown, g.wide, g.deep, RGBAFormat, UnsignedByteType);
  plants.minFilter = plants.magFilter = LinearFilter;
  plants.needsUpdate = true;

  const heightAt = (x: number, z: number): number =>
    ground.has(x, -z) ? ground.at(x, -z) : land.at(x, -z);
  const packedTrees = new Uint16Array(treeBytes.buffer);
  const trees = new Float32Array(facts.trees * 4);
  for (let i = 0; i < facts.trees; i++) {
    const x = packedTrees[i]! / 16 + l.west - origin.east;
    const z = -(packedTrees[facts.trees + i]! / 16 + l.south - origin.north);
    trees.set([x, heightAt(x, z), z, packedTrees[facts.trees * 2 + i]! / 1000], i * 4);
  }

  const f = facts.far;
  const whole = new Uint16Array(farBytes.buffer, 0, f.points * 3);
  const points = new Float32Array(f.points * 3);
  for (let i = 0; i < f.points; i++)
    points.set(
      [
        f.west + whole[i]! * f.cell - origin.east,
        whole[f.points * 2 + i]! * f.step + f.base - origin.up,
        -(f.south + whole[f.points + i]! * f.cell - origin.north),
      ],
      i * 3,
    );
  const index = Uint32Array.from(new Uint16Array(indexBytes.slice().buffer));

  return {
    facts,
    origin,
    course: {
      version: 1,
      id: 'five-lakes',
      name: 'Five Lakes',
      country: 'Switzerland',
      lapMetres: facts.path[facts.path.length - 1]![0] - facts.path[0]![0],
      climbMetres: 0,
      points: facts.path.map(([d, x, y, up]) => ({
        d: d - facts.path[0]![0],
        x: x - origin.east,
        y: y - origin.north,
        z: up - origin.up,
      })),
      sections: [],
      attribution: facts.attribution,
    },
    ground,
    land,
    groundHeights: table(ground.heights, g.wide, g.deep),
    landHeights: table(land.heights, l.wide, l.deep),
    groundMarks: marks(ground, away, lit),
    landMarks: marks(land, null, landLit),
    plants,
    growth: { grass, rose },
    photo,
    landPhoto,
    horizon,
    horizonLight,
    sky,
    gravel,
    gravelNormal,
    far: { points, index, sectors: f.sectors },
    trees,
    heightAt,
    metresFromPath(x, z) {
      const c = Math.round(x - ground.west);
      const r = Math.round(-z - ground.south);
      return c < 0 || r < 0 || c >= g.wide || r >= g.deep ? 16 : away[r * g.wide + c]! / 15.9375;
    },
  };
}
