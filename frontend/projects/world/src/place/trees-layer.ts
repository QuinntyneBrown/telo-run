// The real trees of the valley, each at its own place and height: arolla pine and larch, full close by and a picture far off.
import {
  attribute,
  cameraPosition,
  smoothstep,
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
  uv,
  varying,
  vec3,
  vertexColor,
  normalGeometry,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  type CanvasTexture,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  type InstancedBufferGeometry,
  Mesh,
  Sphere,
  Vector3,
} from 'three/webgpu';
import { SoftPhysicalMaterial } from '../figure/soft-light';
import type { GroundShape } from './ground-shape';
import type { PlaceFiles } from './place-files';
import { boughPicture, DRAWN_TREES, treeCards, treePicture, treeShape } from './grown-tree';

type Vec3 = Node<'vec3'>;
type Num = Node<'float'>;

interface Level {
  readonly mesh: Mesh;
  readonly places: InstancedBufferAttribute;
  /** How much of each tree is left out because it stands before the lens, from 0 to 1. */
  readonly gone: InstancedBufferAttribute;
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
    private readonly shape: GroundShape,
    private readonly sunward: Vector3,
    private readonly share = 1,
  ) {
    this.object.name = 'trees';
    const whole = [treePicture(false), treePicture(true)];
    const bough = [boughPicture(false), boughPicture(true)];
    const total = files.trees.length / 4;
    this.larch = Uint8Array.from({ length: total }, (_, i) => {
      // Larches stand more in the open, pines more in the wood: the photo's seasons cannot tell, so chance does.
      const n =
        Math.sin(files.trees[i * 4]! * 12.9898 + files.trees[i * 4 + 2]! * 78.233) * 43758.5453;
      return n - Math.floor(n) < 0.42 ? 1 : 0;
    });
    this.kinds = [0, 1].map((kind) => {
      const level = (detail: 0 | 1 | 2, to: number, most: number): Level => {
        const g = detail ? treeCards([0, 4, 2][detail]!) : treeShape(kind === 1);
        const places = new InstancedBufferAttribute(new Float32Array(most * 4), 4);
        places.setUsage(DynamicDrawUsage);
        g.setAttribute('place', places);
        const gone = new InstancedBufferAttribute(new Float32Array(most), 1);
        gone.setUsage(DynamicDrawUsage);
        g.setAttribute('gone', gone);
        const mesh = new Mesh(
          g,
          detail
            ? this.material(whole[kind]!, kind === 1, false, detail === 2)
            : this.material(bough[kind]!, kind === 1, true),
        );
        mesh.frustumCulled = false;
        mesh.castShadow = detail < 2;
        mesh.receiveShadow = detail < 2;
        this.object.add(mesh);
        return { mesh, places, gone, to, count: 0 };
      };
      return [level(0, 40 * share, 160), level(1, 190 * share, 1400), level(2, 1700, 12000)];
    });
  }

  private material(
    drawn: CanvasTexture,
    larch: boolean,
    near: boolean,
    far = false,
  ): SoftPhysicalMaterial {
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
      const wide = place.w.mul(
        mix(float(far ? 1.15 : 0.95), float(far ? 1.9 : 1.5), hash(chance.mul(91))),
      );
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
    // A far tree is one of a few that were drawn side by side.
    const which = varying(hash(chance.mul(57)).mul(DRAWN_TREES).floor().div(DRAWN_TREES));
    const picture = texture(
      drawn,
      near
        ? uv()
        : uv()
            .mul(vec2(1 / DRAWN_TREES, 1))
            .add(vec2(which, 0)),
    );
    const bark = picture.b
      .sub(picture.r)
      .mul(far ? 1.6 : 4)
      .clamp(0, 1);
    const deep = vertexColor().g;
    const tone = varying(chance).mul(0.6).add(vertexColor().r.mul(0.4));
    const needles = larch
      ? mix(vec3(0.055, 0.145, 0.042), vec3(0.09, 0.19, 0.052), tone)
      : mix(vec3(0.034, 0.105, 0.046), vec3(0.056, 0.145, 0.056), tone);
    const colour = mix(
      needles.mul(picture.r.mul(1.5).add(near ? 0.75 : 0.42)),
      far ? vec3(0.04, 0.085, 0.034) : vec3(0.13, 0.085, 0.06),
      bark,
    )
      .mul(deep.mul(0.75).add(0.25))
      // No two trees of a wood are equally old, dense or dry.
      .mul(varying(mix(float(0.58), float(1.28), hash(chance.mul(173)))))
      // Shadow maps end close by. Further off a wood lies in the mountain's own shade.
      .mul(
        varying(this.shape.marks(place.xz as unknown as Node<'vec2'>).w)
          .mul(0.5)
          .add(0.5),
      ) as unknown as Vec3;
    // Against the sun a whole crown shows its shaded side, which two crossed pictures cannot know.
    const from = cameraPosition.xz.sub(place.xz).normalize();
    const shaded = varying(
      mix(
        float(0.62),
        float(1),
        smoothstep(-0.9, 0.35, from.dot(vec2(this.sunward.x, this.sunward.z))),
      ),
    );
    m.colorNode = near ? colour : colour.mul(shaded);
    m.opacityNode = picture.a;
    m.alphaTestNode = float(near ? 0.4 : far ? 0.13 : 0.26).add(
      varying(attribute('gone', 'float')).mul(0.8),
    );
    m.alphaToCoverage = true;
    m.roughnessNode = float(0.85);
    m.specularIntensity = near ? 0.2 : 0;
    m.aoNode = deep as unknown as Num;
    m.softLight = ({ lightDirection, lightColor }) => {
      const through = dot(positionViewDirection, lightDirection.negate()).clamp(0, 1).pow(3);
      return colour
        .mul(vec3(0.88, 1.2, 0.6))
        .mul(lightColor)
        .mul(through.mul(0.3).add(near ? 0.2 : 0.06))
        .mul(float(1).sub(bark))
        .mul(0.318) as unknown as Vec3;
    };
    return m;
  }

  /** `you` is the one the camera looks at: no tree may stand between. */
  update(camera: Vector3, you: Vector3, sees: (sphere: Sphere) => boolean): void {
    const { trees } = this.files;
    for (const kind of this.kinds) for (const level of kind) level.count = 0;
    for (let i = 0; i < trees.length; i += 4) {
      const away = Math.hypot(trees[i]! - camera.x, trees[i + 2]! - camera.z);
      // A slow device draws every third tree of the far woods.
      if (this.share < 0.5 && away > 420 && i % 12 > 0) continue;
      const levels = this.kinds[this.larch[i / 4]!]!;
      const tall = trees[i + 3]!;
      // A tree out of the picture still counts if its shadow may reach in.
      if (
        away > 90 &&
        !sees(
          sphere.set(centre.set(trees[i]!, trees[i + 1]! + tall / 2, trees[i + 2]!), tall * 0.7),
        )
      )
        continue;
      const before = away < 40 ? inTheWay(camera, you, trees, i) : 0;
      const shares = levelShares(away, levels[0]!.to, levels[1]!.to);
      for (let n = 0; n < levels.length; n++) {
        const level = levels[n]!;
        if (!shares[n] || (level.count + 1) * 4 > level.places.array.length) continue;
        level.gone.array[level.count] = Math.max(before, 1 - shares[n]!);
        level.places.array.set([trees[i]!, trees[i + 1]!, trees[i + 2]!, tall], level.count * 4);
        level.count++;
      }
    }
    for (const kind of this.kinds)
      for (const level of kind) {
        level.mesh.visible = level.count > 0;
        (level.mesh.geometry as InstancedBufferGeometry).instanceCount = level.count;
        level.places.clearUpdateRanges();
        level.places.addUpdateRange(0, level.count * 4);
        level.places.needsUpdate = true;
        level.gone.clearUpdateRanges();
        level.gone.addUpdateRange(0, level.count);
        level.gone.needsUpdate = true;
      }
  }
}
const sphere = new Sphere();
const centre = new Vector3();

/** How much of each level of detail is drawn at a distance: one grows in while the one before it goes, so that no tree jumps. */
export function levelShares(away: number, first: number, second: number): [number, number, number] {
  const past = (edge: number): number =>
    Math.min(Math.max((away - edge * 0.88) / (edge * 0.12), 0), 1);
  const a = past(first);
  const b = past(second);
  // The next one is whole by the middle of the change, and only then does the first go.
  const into = (t: number): number => Math.min(t * 2, 1);
  const out = (t: number): number => Math.min((1 - t) * 2, 1);
  return [out(a), Math.min(into(a), out(b)), into(b)];
}

/** How much a tree hides of the line from the camera to you, from 0 to 1. */
export function inTheWay(
  camera: { x: number; y: number; z: number },
  you: { x: number; y: number; z: number },
  trees: ArrayLike<number>,
  i: number,
): number {
  const dx = you.x - camera.x;
  const dz = you.z - camera.z;
  const x = trees[i]! - camera.x;
  const z = trees[i + 2]! - camera.z;
  const t = Math.min(Math.max((x * dx + z * dz) / (dx * dx + dz * dz || 1), 0), 1);
  const tall = trees[i + 3]!;
  // The line passes over a tree that is lower than it.
  if (camera.y + (you.y - camera.y) * t > trees[i + 1]! + tall) return 0;
  const free = Math.hypot(x - dx * t, z - dz * t) - tall * 0.24;
  return Math.min(Math.max((1.6 - free) / 1.2, 0), 1);
}
