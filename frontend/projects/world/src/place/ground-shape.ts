// Where the ground is, for the vertex shader: the same numbers that HeightGrid gives the rest of the scene.
import { float, Fn, int, ivec2, mix, smoothstep, texture, textureLoad, vec2 } from 'three/tsl';
import type { DataTexture, Node } from 'three/webgpu';
import type { HeightGrid, PlaceFiles } from './place-files';

type Num = Node<'float'>;
type Vec2 = Node<'vec2'>;
type Vec4 = Node<'vec4'>;

function between(heights: DataTexture, grid: HeightGrid, xz: Vec2): Num {
  const at = vec2(xz.x.sub(grid.west), xz.y.negate().sub(grid.south))
    .div(grid.cell)
    .clamp(vec2(0), vec2(grid.wide - 1.001, grid.deep - 1.001))
    .toVar();
  const corner = ivec2(at.floor()).toVar();
  const part = at.fract();
  const read = (x: number, y: number): Num =>
    textureLoad(heights, corner.add(ivec2(int(x), int(y)))).r as unknown as Num;
  return mix(
    mix(read(0, 0), read(1, 0), part.x),
    mix(read(0, 1), read(1, 1), part.x),
    part.y,
  ) as unknown as Num;
}

/** Metres inside the fine ground, from its nearest edge. */
function insideBy(grid: HeightGrid, xz: Vec2): Num {
  const east = xz.x.sub(grid.west);
  const north = xz.y.negate().sub(grid.south);
  return east
    .min(float((grid.wide - 1) * grid.cell).sub(east))
    .min(north)
    .min(float((grid.deep - 1) * grid.cell).sub(north)) as unknown as Num;
}

export class GroundShape {
  constructor(private readonly files: PlaceFiles) {}

  /** Metres above the scene's level at east and south. */
  height(xz: Vec2): Num {
    const f = this.files;
    return Fn(() => {
      const fine = smoothstep(2, 30, insideBy(f.ground, xz));
      return mix(between(f.landHeights, f.land, xz), between(f.groundHeights, f.ground, xz), fine);
    })() as unknown as Num;
  }

  private uv(grid: HeightGrid, xz: Vec2, half = 0.5): Vec2 {
    return vec2(
      xz.x.sub(grid.west).div(grid.cell).add(half).div(grid.wide),
      xz.y.negate().sub(grid.south).div(grid.cell).add(half).div(grid.deep),
    ) as unknown as Vec2;
  }

  /** The nearest place that the land covers. Beyond its edge the mountains take over. */
  within(xz: Vec2): Vec2 {
    const { west, south, wide, deep, cell } = this.files.land;
    const rim = 14;
    return xz.clamp(
      vec2(west + rim, -(south + (deep - 1) * cell) + rim),
      vec2(west + (wide - 1) * cell - rim, -south - rim),
    ) as unknown as Vec2;
  }

  /** 1 on the fine ground, 0 beyond it. */
  fine(xz: Vec2): Num {
    return smoothstep(2, 30, insideBy(this.files.ground, xz)) as unknown as Num;
  }

  /** Slope east, slope north, metres to the path's middle, and sun past the mountains. */
  marks(xz: Vec2): Vec4 {
    const f = this.files;
    return mix(
      texture(f.landMarks, this.uv(f.land, xz)).level(float(0)),
      texture(f.groundMarks, this.uv(f.ground, xz)).level(float(0)),
      this.fine(xz),
    ) as unknown as Vec4;
  }

  /** How thick grass and alpenrose grow. */
  plants(xz: Vec2): Node<'vec4'> {
    return texture(this.files.plants, this.uv(this.files.ground, xz)).level(
      float(0),
    ) as unknown as Node<'vec4'>;
  }

  /** The air photo's colour: from `level` 0 as sharp as it is, or softer. */
  photo(xz: Vec2, level?: number): Node<'vec3'> {
    const f = this.files;
    const [wide, deep] = f.facts.land.photo;
    const near = texture(f.photo, this.uv(f.ground, xz));
    const far = texture(
      f.landPhoto,
      vec2(xz.x.sub(f.land.west).div(wide), xz.y.negate().sub(f.land.south).div(deep)),
    );
    const close = (level === undefined ? near : near.level(float(level))).rgb;
    // Under the wood the near photo is empty.
    const known = smoothstep(0.012, 0.03, close.x.add(close.y).add(close.z));
    return mix(
      (level === undefined ? far : far.level(float(level))).rgb,
      close,
      this.fine(xz).mul(known),
    ) as unknown as Node<'vec3'>;
  }
}
