// The sky, the sun and the air between: one source for the background, the light from all round, the haze and the water.
import {
  dot,
  exp,
  float,
  Fn,
  mix,
  positionWorld,
  cameraPosition,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BackSide,
  MathUtils,
  Mesh,
  MeshBasicNodeMaterial,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three/webgpu';
import type { PlaceFiles } from './place-files';

type Num = Node<'float'>;
type Vec3 = Node<'vec3'>;

/** The square root of light over this is what the sky picture holds (tools/scenery/build_sky.py). */
const SKY_MOST = 6;

export class Air {
  /** Towards the sun. */
  readonly sunward: Vector3;
  private readonly towards;
  readonly skyLight = uniform(0.5);

  constructor(private readonly files: PlaceFiles) {
    const azimuth = MathUtils.degToRad(files.facts.sun.azimuth);
    const up = MathUtils.degToRad(files.facts.sun.elevation);
    this.sunward = new Vector3(
      Math.sin(azimuth) * Math.cos(up),
      Math.sin(up),
      -Math.cos(azimuth) * Math.cos(up),
    );
    this.towards = uniform(this.sunward);
  }

  /** Light from the clear sky and its clouds in a direction. */
  sky(direction: Vec3): Vec3 {
    const d = direction.normalize();
    const turned = d.z
      .negate()
      .atan(d.x)
      .negate()
      .div(Math.PI * 2);
    // East is a quarter turn from north, and the sun sits in the middle column of the picture.
    const u = turned.add(0.25 - this.files.facts.sun.azimuth / 360 + 0.5);
    const v = d.y
      .clamp(0.004, 0.999)
      .asin()
      .div(Math.PI / 2);
    const seen = texture(this.files.sky, vec2(u, v)).level(float(0)).rgb;
    const light = seen.mul(seen).mul(SKY_MOST);
    const near = dot(d, this.towards).clamp(0, 1);
    // Morning: rose and gold low down, strongest towards the sun.
    const low = exp(d.y.max(0).mul(-5.5));
    const warm = mix(vec3(1.14, 0.85, 0.85), vec3(1.22, 0.92, 0.66), near.pow(2));
    return light.mul(mix(vec3(0.82, 0.95, 1.12), warm, low)).mul(this.skyLight) as unknown as Vec3;
  }

  /** The colour distance fades to. */
  haze(direction: Vec3): Vec3 {
    const near = dot(direction.normalize(), this.towards).mul(0.5).add(0.5);
    return mix(vec3(0.45, 0.53, 0.68), vec3(1.25, 0.86, 0.6), near.pow(3.2))
      .mul(this.skyLight)
      .mul(1.25) as unknown as Vec3;
  }

  /** How much of a thing the air hides: thicker low in the valley, thin above. */
  thickness(): Num {
    return Fn(() => {
      const away = positionWorld.sub(cameraPosition);
      const far = away.length();
      const high = positionWorld.y.add(cameraPosition.y).mul(0.5).max(0);
      const dense = exp(high.mul(-1 / 900)).mul(0.000062);
      return float(1)
        .sub(exp(far.mul(dense).negate()))
        .mul(smoothstep(20, 260, far));
    })() as unknown as Num;
  }

  /** The dome behind everything. */
  dome(): Mesh {
    const m = new MeshBasicNodeMaterial();
    m.side = BackSide;
    m.fog = false;
    m.depthWrite = false;
    const d = positionWorld.sub(cameraPosition).normalize() as unknown as Vec3;
    const disc = smoothstep(0.9999, 0.99996, dot(d, this.towards)).mul(40);
    const glow = dot(d, this.towards).max(0).pow(420).mul(1.6);
    m.colorNode = this.sky(d).add(vec3(1, 0.84, 0.62).mul(disc.add(glow))) as unknown as Vec3;
    const dome = new Mesh(new SphereGeometry(60000, 48, 24), m);
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    dome.name = 'sky';
    return dome;
  }

  /** What lights things from all round: the sky above and sunlit meadow below. */
  surroundings(): Scene {
    const scene = new Scene();
    const m = new MeshBasicNodeMaterial();
    m.side = BackSide;
    const d = positionWorld.normalize() as unknown as Vec3;
    const meadow = vec3(0.3, 0.29, 0.17).mul(this.skyLight);
    m.colorNode = mix(meadow, this.sky(d), smoothstep(-0.06, 0.1, d.y)) as unknown as Vec3;
    scene.add(new Mesh(new SphereGeometry(10, 48, 24), m));
    return scene;
  }
}
