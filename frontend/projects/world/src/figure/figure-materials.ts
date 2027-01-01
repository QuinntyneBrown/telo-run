// What each part of a runner is made of: skin that lets light through, technical cloth, knitted shoes, strands of hair, wet eyes.
import {
  attribute,
  dot,
  float,
  fwidth,
  interleavedGradientNoise,
  mix,
  mx_noise_float,
  normalMap,
  normalLocal,
  normalView,
  normalWorld,
  positionViewDirection,
  screenCoordinate,
  smoothstep,
  texture,
  transformNormalToView,
  uv,
  vec2,
  vec3,
  varying,
  tangentLocal,
} from 'three/tsl';
import type { MeshStandardMaterial, Node, Texture } from 'three/webgpu';
import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshPhysicalNodeMaterial,
  MeshStandardNodeMaterial,
  RepeatWrapping,
  RGBAFormat,
  Vector2,
} from 'three/webgpu';
import { SoftPhysicalMaterial } from './soft-light';
import { ribbonPicture } from './strand-hair';

export interface HairLook {
  readonly colour: string;
  /** How tightly the strands coil, from 0 for straight. */
  readonly curl: number;
  /** Braided rows over the scalp, or 0. */
  readonly rows: number;
  /** Tied back, so the strands lie in long lines. */
  readonly pulled: boolean;
  readonly layers: number;
  /** How flat the strands lie along the head, from 0 for straight up. */
  readonly lean: number;
  /** What hangs from the tie, if anything does. */
  readonly tail?: 'loose' | 'braid';
}

const saturate = (v: Node<'float'>): Node<'float'> => v.clamp(0, 1);

/** A seamless picture of points, each with its own chance: strands seen from their ends, or along them. */
let strands: DataTexture | null = null;
function strandPicture(): DataTexture {
  if (strands) return strands;
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 20270101;
  const next = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < data.length; i++) data[i] = Math.floor(next() * 256);
  strands = new DataTexture(data, size, size, RGBAFormat);
  strands.wrapS = strands.wrapT = RepeatWrapping;
  strands.magFilter = LinearFilter;
  strands.minFilter = LinearMipmapLinearFilter;
  strands.generateMipmaps = true;
  strands.anisotropy = 8;
  strands.needsUpdate = true;
  return strands;
}

interface Maps {
  readonly map: Texture | null;
  readonly normalMap: Texture | null;
  readonly roughnessMap: Texture | null;
}

function sharpen(maps: Maps): void {
  for (const map of [maps.map, maps.normalMap, maps.roughnessMap]) if (map) map.anisotropy = 8;
}

/** Red light bleeds past the edge of the shade, and thin ears and fingers glow when the sun is behind them. */
export function skinMaterial(source: MeshStandardMaterial): SoftPhysicalMaterial {
  sharpen(source);
  const m = new SoftPhysicalMaterial();
  m.name = 'skin';
  // The whole head throws its shadow, or sun from behind would reach the teeth.
  m.shadowSide = DoubleSide;
  const orm = texture(source.roughnessMap!);
  const painted = texture(source.map!).rgb;
  // Lips carry more blue than the skin round them, and under a blue sky they would turn grey.
  const warm = vec3(painted.r, painted.g, painted.b.min(painted.g.mul(0.92)));
  // Blue in the other picture says where hair grows: roots darken the scalp there.
  const colour = warm.mul(orm.b.mul(-0.6).add(1));
  m.colorNode = colour;
  // The sunlit path throws warm light up under chins, brows and arms.
  m.emissiveNode = colour
    .mul(vec3(1, 0.78, 0.6))
    .mul(normalWorld.y.mul(-0.5).add(0.5).mul(0.2).add(0.055))
    .mul(orm.r);
  m.normalNode = normalMap(texture(source.normalMap!), vec2(0.7, 0.7));
  m.aoNode = orm.r;
  const edge = float(1).sub(saturate(dot(normalView, positionViewDirection)));
  m.roughnessNode = orm.g.add(0.05).add(mx_noise_float(uv().mul(60)).mul(0.05));
  m.specularIntensityNode = float(0.36).mul(float(1).sub(orm.b.mul(0.9)));
  // Sweat shines in patches, never as one coat of varnish, and not between the hair.
  const sweat = smoothstep(0.1, 0.6, mx_noise_float(uv().mul(26)))
    .mul(0.16)
    .add(0.03);
  m.clearcoatNode = sweat.mul(float(1).sub(orm.b));
  m.clearcoatRoughness = 0.32;
  m.softLight = ({ lightDirection, lightColor }) => {
    const facing = dot(normalView, lightDirection);
    const wrapped = saturate(facing.add(0.42).div(1.42)).pow(1.6);
    const bleed = saturate(wrapped.sub(saturate(facing)));
    const through = saturate(
      dot(positionViewDirection, lightDirection.add(normalView.mul(0.35)).negate()),
    )
      .pow(5)
      .mul(edge)
      .mul(0.35);
    return colour
      .mul(vec3(1, 0.36, 0.2))
      .mul(lightColor)
      .mul(bleed.mul(0.34).add(through))
      .mul(orm.r)
      .mul(0.318);
  };
  return m;
}

/** Technical cloth: a weave that shows only from close, a soft edge, and sun through it where it hangs free. */
export function kitMaterial(source: MeshStandardMaterial): SoftPhysicalMaterial {
  sharpen(source);
  const m = new SoftPhysicalMaterial();
  m.name = 'kit';
  m.side = DoubleSide;
  const colour = texture(source.map!).rgb;
  const orm = texture(source.roughnessMap!);
  const at = uv().mul(vec2(430, 300));
  const blur = saturate(fwidth(at.x).add(fwidth(at.y)).mul(0.6).oneMinus());
  const knit = at.x.mul(6.2832).sin().mul(at.y.mul(6.2832).sin());
  // Bright cloth in full sun would wash out to pastel.
  m.colorNode = colour.mul(colour.mul(0.16).add(0.72)).mul(knit.mul(0.07).mul(blur).add(1));
  const bump = vec3(at.x.mul(6.2832).cos().mul(0.16), at.y.mul(6.2832).cos().mul(0.16), 0).mul(
    blur,
  );
  const sewn = texture(source.normalMap!).xyz;
  m.normalNode = normalMap(sewn.add(bump.mul(0.5)) as unknown as Node<'vec3'>, vec2(0.8, 0.8));
  m.aoNode = orm.r;
  m.roughnessNode = orm.g;
  m.sheen = 0.35;
  m.sheenRoughness = 0.45;
  m.sheenColor.set(0.5, 0.5, 0.5);
  m.specularIntensity = 0.45;
  m.softLight = ({ lightDirection, lightColor }) => {
    const behind = saturate(dot(normalView, lightDirection).negate());
    return colour.mul(lightColor).mul(behind.mul(0.16)).mul(orm.r).mul(0.318);
  };
  return m;
}

export function shoeMaterial(source: MeshStandardMaterial): MeshStandardNodeMaterial {
  sharpen(source);
  const m = new MeshStandardNodeMaterial();
  m.name = 'shoe';
  m.side = DoubleSide;
  const orm = texture(source.roughnessMap!);
  m.colorNode = texture(source.map!).rgb;
  m.normalNode = normalMap(texture(source.normalMap!), vec2(1, 1));
  m.aoNode = orm.r;
  m.roughnessNode = orm.g;
  return m;
}

/** The sun on a strand is a line across the hair, not a spot: brightest where the strand runs square to it. */
function strandShine(
  m: SoftPhysicalMaterial,
  along: Node<'vec3'>,
  colour: Node<'vec3'>,
  amount: Node<'float'>,
): void {
  m.softLight = ({ lightDirection, lightColor }) => {
    const half = lightDirection.add(positionViewDirection).normalize();
    const across = dot(along, half);
    const line = saturate(float(1).sub(across.mul(across))).sqrt();
    const wrap = saturate(dot(normalView, lightDirection).add(0.35).div(1.35));
    const first = line.pow(90).mul(0.16);
    const second = line.pow(22).mul(0.5);
    return lightColor
      .mul(wrap)
      .mul(vec3(first).add(colour.mul(second)))
      .mul(amount)
      .mul(0.318);
  };
}

/** Strands in layers from the scalp. A layer keeps a strand only if that strand is long enough to reach it. */
export function hairMaterial(
  look: HairLook,
  colour: Node<'vec3'>,
  beard = false,
  /** Ribbons of strands lie over it. Then it keeps back from the hairline. */
  covered = false,
): SoftPhysicalMaterial {
  const m = new SoftPhysicalMaterial();
  m.name = beard ? 'beard' : 'hair';
  const marks = attribute('color', 'vec4') as unknown as Node<'vec4'>;
  const layer = marks.x;
  const inside = marks.y;
  const at = uv();
  const coil =
    look.curl > 0
      ? vec2(
          mx_noise_float(at.mul(vec2(60, 30))),
          mx_noise_float(at.mul(vec2(60, 30)).add(7.3)),
        ).mul(0.006 * look.curl)
      : vec2(0);
  const place = at.add(coil);
  const tile = beard
    ? vec2(4, 1)
    : look.pulled
      ? vec2(3, 0.16)
      : look.curl > 1
        ? vec2(1.1, 0.34)
        : vec2(2.2, 0.22);
  const chance = texture(strandPicture(), place.mul(tile));
  const clump = texture(strandPicture(), place.mul(tile).mul(look.curl > 1 ? 0.16 : 0.21));
  // Tight coils make one round shape, straight hair ends where each strand does.
  const loose = look.curl > 1 || beard ? 0.3 : 0.62;
  // From far away many strands share one dot: settle on their middle length, or the hair sparkles.
  const crowd = saturate(
    fwidth(place.x.mul(tile.x))
      .add(fwidth(place.y.mul(tile.y)))
      .mul(256 * 0.5)
      .sub(0.4)
      .div(1.6),
  );
  let reach = mix(
    chance.r
      .mul(loose)
      .add(clump.g.mul(0.38))
      .add(0.62 - loose),
    clump.g.mul(0.3).add(0.56),
    crowd,
  ) as Node<'float'>;
  if (look.rows > 0) {
    const row = at.x.mul(look.rows).fract().sub(0.5).abs();
    const ridge = smoothstep(0.5, 0.36, row);
    const plait = at.y.mul(55).add(row.mul(5)).fract().sub(0.5).abs().mul(1.2);
    reach = reach.mul(0.35).add(0.62).mul(ridge).mul(plait.oneMinus().mul(0.5).add(0.6));
  }
  // At the whorl all strands meet in one point of the picture, and would leave it bare.
  reach = mix(reach, float(0.6), smoothstep(0.3, 0.1, at.y));
  const soft = saturate(fwidth(reach).mul(0.8).add(0.08).add(crowd.mul(0.12)));
  const keep = smoothstep(
    layer.sub(soft),
    layer.add(soft),
    reach.mul(inside.mul(0.55).add(0.5)),
  ).mul(
    smoothstep(
      chance.a.mul(0.5),
      chance.a.mul(0.5).add(beard ? 0.62 : 0.5),
      covered ? inside.sub(0.22) : inside,
    ),
  );
  softEdge(m, keep, 0.12, 0.92);
  const vary = mix(chance.b.mul(0.5).add(clump.a.mul(0.5)), clump.a.mul(0.5).add(0.25), crowd);
  const deep = layer.pow(0.8).mul(0.78).add(0.22);
  const tint = colour
    .mul(vary.mul(0.7).add(beard ? 1.15 : 0.65))
    .add(beard ? vec3(0.045, 0.029, 0.02).mul(vary.add(0.3)) : vec3(0.02, 0.014, 0.011).mul(vary))
    .mul(deep);
  m.colorNode = tint;
  m.roughnessNode = float(0.72);
  // Little of it: a full one turns dark hair pale wherever the sun grazes it.
  m.specularIntensity = 0.06;
  m.aoNode = deep;
  const along = varying(transformNormalToView(tangentLocal)).normalize();
  strandShine(
    m,
    along,
    colour,
    // Round the whorl strands run every way at once: no line of light there.
    smoothstep(0.2, 0.55, at.y)
      .mul(deep)
      .mul(look.rows > 0 ? 0.3 : look.pulled ? 0.7 : look.curl > 0.8 ? 0.06 : 0.2),
  );
  return m;
}

/** Ribbons of strands (strand-hair.ts): dark at the root, lighter to the tip, each with its own shade. */
export function strandMaterial(
  look: HairLook,
  colour: Node<'vec3'>,
  beard = false,
): SoftPhysicalMaterial {
  const m = new SoftPhysicalMaterial();
  m.name = beard ? 'beard-strands' : 'strands';
  m.side = DoubleSide;
  const marks = attribute('color', 'vec4') as unknown as Node<'vec4'>;
  const picture = texture(ribbonPicture(), uv());
  const up = marks.x;
  const deep = mix(float(look.pulled || beard ? 0.7 : 0.34), float(1), smoothstep(0, 0.75, up));
  const tint = colour
    .mul(marks.y.mul(0.6).add(0.72))
    .mul(picture.r.mul(0.95).add(0.42))
    .add(vec3(0.011, 0.0075, 0.005).mul(marks.y))
    .mul(deep) as unknown as Node<'vec3'>;
  m.colorNode = tint;
  m.roughnessNode = float(0.62);
  m.specularIntensity = 0.015;
  m.aoNode = deep as unknown as Node<'float'>;
  // Both sides are lit as the head they lie on.
  m.normalNode = varying(transformNormalToView(normalLocal)).normalize() as unknown as Node<'vec3'>;
  // Mipmaps thin out what is small. Further away a ribbon is one soft strand.
  const far = saturate(
    fwidth(uv().x)
      .mul(8 * 64)
      .sub(0.6)
      .div(4),
  );
  softEdge(m, mix(picture.a, picture.a.mul(1.5), far) as unknown as Node<'float'>, 0.14, 0.6);
  const along = varying(transformNormalToView(tangentLocal)).normalize();
  strandShine(
    m,
    along,
    colour,
    deep.mul(look.curl > 0.8 || beard ? 0.22 : look.pulled ? 0.62 : 0.5),
  );
  return m;
}

/** Strands let what is behind them through by degrees. Three.js would sharpen the edge to one pixel. */
function softEdge(
  m: MeshStandardNodeMaterial,
  shown: Node<'float'>,
  from: number,
  to: number,
): void {
  // Four samples give five steps. A little grain hides them.
  const grain = interleavedGradientNoise(screenCoordinate.xy).sub(0.5).mul(0.24);
  const share = smoothstep(from, to, shown);
  m.opacityNode = saturate(
    share.add(grain.mul(smoothstep(0, 0.2, share)).mul(smoothstep(1, 0.8, share))),
  );
  m.alphaToCoverage = true;
}

/** A braid or a ponytail: painted strands with the same shine. */
export function tailMaterial(
  source: MeshStandardMaterial,
  colour: Node<'vec3'>,
): SoftPhysicalMaterial {
  const m = new SoftPhysicalMaterial();
  m.name = 'tail';
  m.side = DoubleSide;
  const picture = texture(source.map!);
  m.colorNode = colour.mul(picture.r.pow(1.5).mul(1.5));
  softEdge(m, picture.a as unknown as Node<'float'>, 0.12, 0.75);
  m.roughnessNode = float(0.6);
  m.specularIntensity = 0.3;
  strandShine(m, transformNormalToView(vec3(0, 1, 0)).normalize(), colour, picture.r.mul(0.35));
  return m;
}

export function eyeMaterial(source: MeshStandardMaterial): SoftPhysicalMaterial {
  const m = new SoftPhysicalMaterial();
  m.name = 'eyes';
  // The lid shades the top of the eye, or it stares.
  const lid = mix(float(0.6), float(1), smoothstep(0.35, -0.25, normalView.y));
  const seen = texture(source.map!).rgb;
  // The picture's brown is red under a warm sun.
  const grey = dot(seen, vec3(0.33));
  m.colorNode = mix(seen, vec3(grey), 0.35).mul(0.8).mul(lid);
  m.roughnessNode = float(0.06);
  m.specularIntensity = 0.75;
  m.aoNode = lid;
  return m;
}

/** Teeth, deep in the shade of the lips. */
export function teethMaterial(source: MeshStandardMaterial): MeshStandardNodeMaterial {
  const m = new MeshStandardNodeMaterial();
  m.name = 'teeth';
  // Smoothed, or the gaps between them look like a grille.
  const grey = texture(source.map!).r.mul(0.3).add(0.62);
  m.colorNode = vec3(0.42, 0.31, 0.21).mul(grey);
  m.roughnessNode = float(0.7);
  m.aoNode = float(0.35);
  return m;
}

/** Brows and lashes: cut out of a picture, in the colour of the hair. */
export function browMaterial(source: MeshStandardMaterial): MeshStandardNodeMaterial {
  const m = new MeshPhysicalNodeMaterial();
  m.name = source.name;
  // Or the sky turns dark brows grey.
  m.specularIntensity = 0.02;
  m.side = DoubleSide;
  m.colorNode = vec3(source.color.r, source.color.g, source.color.b)
    .mul(0.9)
    .add(vec3(0.016, 0.009, 0.006));
  softEdge(m, texture(source.map!).a as unknown as Node<'float'>, 0.05, 0.85);
  m.roughnessNode = float(0.85);
  return m;
}

/** Everything in one picture, for a runner further up the path. */
export function farMaterial(source: MeshStandardMaterial): MeshStandardNodeMaterial {
  const m = shoeMaterial(source);
  m.name = 'far';
  // Lit as the near figure is, or a runner would change colour on the way.
  m.emissiveNode = texture(source.map!)
    .rgb.mul(vec3(1, 0.82, 0.68))
    .mul(normalWorld.y.mul(-0.5).add(0.5).mul(0.14).add(0.04));
  m.normalScale = new Vector2(0.7, 0.7);
  return m;
}
