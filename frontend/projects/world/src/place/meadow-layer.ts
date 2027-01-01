// Grass and flowers. Squares of them are laid around the camera where it looks: thick close by, thinner and broader further off.
// Each blade takes its height from the ground and its colour from the air photo, so the meadow changes where the real one does.
import {
  attribute,
  cameraPosition,
  cos,
  dot,
  float,
  Fn,
  hash,
  mix,
  mx_noise_float,
  positionGeometry,
  positionViewDirection,
  sin,
  smoothstep,
  texture,
  transformNormalToView,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  CanvasTexture,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  BufferAttribute,
  Mesh,
  SRGBColorSpace,
  Sphere,
  Vector2,
  Vector3,
} from 'three/webgpu';
import { SoftPhysicalMaterial } from '../figure/soft-light';
import type { GroundShape } from './ground-shape';
import type { PlaceFiles } from './place-files';
import { seeded } from './seeded';

type Num = Node<'float'>;
type Vec2 = Node<'vec2'>;
type Vec3 = Node<'vec3'>;

interface Ring {
  /** Metres along the side of a square, and how far from the camera squares of this kind lie. */
  readonly side: number;
  readonly from: number;
  readonly to: number;
  readonly tufts: number;
  /** Blades in a tuft close by. None means that a tuft is a card with painted blades. */
  readonly blades: number;
  readonly parts: number;
  /** Metres across a blade or a card. */
  readonly width: number;
  /** How much taller than life, so that few cards still cover the ground. */
  readonly lift: number;
  readonly heads: number;
  readonly pool: number;
}

const RINGS: readonly Ring[] = [
  {
    side: 4,
    from: 0,
    to: 7,
    tufts: 1000,
    blades: 6,
    parts: 2,
    width: 0.01,
    lift: 1,
    heads: 560,
    pool: 16,
  },
  {
    side: 14,
    from: 7,
    to: 36,
    tufts: 7200,
    blades: 0,
    parts: 1,
    width: 0.58,
    lift: 1.22,
    heads: 2600,
    pool: 20,
  },
  {
    side: 50,
    from: 36,
    to: 150,
    tufts: 4800,
    blades: 0,
    parts: 1,
    width: 1.9,
    lift: 1.45,
    heads: 3400,
    pool: 20,
  },
];

export class MeadowLayer {
  readonly object = new Group();
  readonly time = uniform(0);
  /** Metres beyond which a slow device draws no flowers. */
  private readonly bloomsTo: number;
  private readonly squares: {
    ring: Ring;
    meshes: { mesh: Mesh; corner: Vector2 }[];
    flowers: { mesh: Mesh; corner: Vector2 }[];
  }[];

  constructor(
    private readonly shape: GroundShape,
    /** From 0 to 1: how much of it this device draws. */
    share = 1,
  ) {
    this.object.name = 'meadow';
    this.bloomsTo = share < 0.3 ? 30 : Infinity;
    const petals = flowerPicture();
    const painted = bladePicture();
    this.squares = RINGS.map((ring, n) => {
      const tufts = (ring.blades ? tuftGeometry : cardGeometry)(
        ring,
        Math.round(ring.tufts * share),
        n + 1,
      );
      const heads = headGeometry(ring.side, Math.round(ring.heads * share), n + 10);
      const make = (
        geometry: InstancedBufferGeometry,
        flower: boolean,
      ): { mesh: Mesh; corner: Vector2 } => {
        const corner = new Vector2();
        const mesh = new Mesh(
          geometry,
          flower ? this.flowers(ring, n, corner, petals) : this.grass(ring, corner, painted),
        );
        mesh.frustumCulled = false;
        mesh.visible = false;
        mesh.receiveShadow = true;
        this.object.add(mesh);
        return { mesh, corner };
      };
      return {
        ring,
        meshes: Array.from({ length: ring.pool }, () => make(tufts, false)),
        flowers: Array.from({ length: ring.pool }, () => make(heads, true)),
      };
    });
  }

  /** A push from the wind at a place: long waves that cross the meadow, and a tremble. */
  private wind(at: Vec2): Vec2 {
    const wave = mx_noise_float(at.mul(0.09).sub(vec2(this.time.mul(0.55), this.time.mul(0.2))))
      .mul(0.5)
      .add(0.45);
    const shake = sin(this.time.mul(3.1).add(at.x.mul(1.7)).add(at.y.mul(2.3))).mul(0.16);
    return vec2(wave.add(shake), wave.mul(0.35).sub(shake.mul(0.5))) as unknown as Vec2;
  }

  private grass(ring: Ring, corner: Vector2, painted: CanvasTexture): SoftPhysicalMaterial {
    const m = new SoftPhysicalMaterial();
    m.name = 'grass';
    m.side = DoubleSide;
    const tuft = attribute('tuft', 'vec4') as unknown as Node<'vec4'>; // place in the square, turn and chance
    const blade = attribute('blade', 'vec4') as unknown as Node<'vec4'>; // lean, side, height along the blade, chance
    const at = uniform(corner).add(tuft.xy) as unknown as Vec2;
    const plants = varying(this.shape.plants(at));
    const marks = this.shape.marks(at);
    const lush = mx_noise_float(at.mul(0.21)).mul(0.5).add(0.5);
    const clump = mx_noise_float(at.mul(1.3)).mul(0.5).add(0.5);
    const made = Fn(() => {
      const grows = plants.r.mul(smoothstep(1.28, 1.75, marks.z.add(tuft.w.mul(0.35))));
      // A blade right at the lens would be a post across the picture.
      const near =
        ring.from > 0
          ? smoothstep(ring.from - 4, ring.from + 3, dist(at))
          : smoothstep(0.7, 1.4, dist(at));
      const far = smoothstep(ring.to + 2, ring.to - ring.to * 0.16, dist(at));
      const stands = smoothstep(0.02, 0.2, grows.mul(1.15).sub(tuft.w.mul(0.75)))
        .mul(near)
        .mul(far);
      const tall = mix(float(0.13), float(0.5), lush.mul(0.5).add(clump.mul(0.5)).pow(1.4))
        .mul(ring.lift)
        .mul(blade.w.mul(0.55).add(0.7))
        .mul(smoothstep(1.2, 2.6, marks.z).mul(0.62).add(0.38))
        .mul(stands);
      const c = cos(tuft.z);
      const s = sin(tuft.z);
      const turn = (v: Vec2): Vec2 =>
        vec2(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c))) as unknown as Vec2;
      const up = blade.z;
      const g = positionGeometry;
      const bend = up.mul(up).mul(tall);
      const side = turn(vec2(g.x, g.z) as unknown as Vec2);
      const lean = turn(
        vec2(cos(blade.x), sin(blade.x)).mul(blade.w.mul(0.5).add(0.3)) as unknown as Vec2,
      ).mul(bend);
      const blown = this.wind(at).mul(bend).mul(0.55);
      const flat = at
        .add(side.mul(smoothstep(0, 0.1, stands)))
        .add(lean)
        .add(blown)
        // On a bank grass leans out from it, and both ends of a card follow the ground.
        .sub(vec2(marks.x, marks.y.negate()).clamp(-1, 1).mul(up).mul(tall).mul(0.4));
      const falls = side.x.mul(marks.x).sub(side.y.mul(marks.y));
      return vec3(
        flat.x,
        this.shape.height(at).add(falls).add(up.mul(tall).mul(0.94)).sub(0.01),
        flat.y,
      );
    })();
    m.positionNode = made as unknown as Vec3;
    const up = varying(blade.z);
    const photo = varying(this.shape.photo(at, 2));
    const chance = varying(hash(tuft.w.mul(9173).add(blade.w.mul(311))));
    // The photo is from midday: turn it towards fresh July grass, dry some blades, and darken the roots.
    const fresh = mix(vec3(0.1, 0.155, 0.032), vec3(0.235, 0.255, 0.065), varying(lush));
    const own = mix(fresh, photo.mul(vec3(0.92, 1.0, 0.62)), 0.42);
    const dry = mix(own, vec3(0.36, 0.3, 0.13), smoothstep(0.72, 1, chance).mul(0.7));
    const picture = ring.blades ? null : texture(painted, uv());
    const shade = picture ? picture.r.mul(0.9).add(0.5) : float(1);
    // Far cards start in the colour of the ground, or they lie on it like dark logs.
    const colour = dry
      .mul(mix(float(ring.blades ? 0.3 : 0.92), float(ring.blades ? 1.32 : 1.5), up.pow(0.85)))
      .mul(shade)
      .toVar() as unknown as Vec3;
    if (picture) {
      m.opacityNode = picture.a;
      m.alphaTestNode = float(0.3);
      m.alphaToCoverage = true;
    }
    m.colorNode = colour;
    m.roughnessNode = float(0.62);
    m.specularIntensity = 0;
    const slope = vec3(marks.x.negate(), 1, marks.y);
    m.normalNode = transformNormalToView(
      varying(
        slope.add(
          vec3(cos(blade.x.add(tuft.z)), 0, sin(blade.x.add(tuft.z))).mul(
            ring.from > 20 ? 0.12 : 0.45,
          ),
        ),
      ),
    ).normalize();
    m.aoNode = ring.blades ? up.mul(0.65).add(0.35) : up.mul(0.3).add(0.7);
    const lit = varying(marks.w);
    m.receivedShadowNode = ((shadow: Node) =>
      (shadow as unknown as Num).mul(lit)) as unknown as typeof m.receivedShadowNode;
    m.softLight = ({ lightDirection, lightColor }) => {
      // Sun from behind makes blades glow.
      const through = dot(positionViewDirection, lightDirection.negate()).clamp(0, 1).pow(3);
      return colour
        .mul(vec3(1.25, 1.2, 0.5))
        .mul(lightColor)
        .mul(through.mul(ring.from > 20 ? 0.3 : 0.75).add(ring.from > 20 ? 0.08 : 0.16))
        .mul(up)
        .mul(0.318) as unknown as Vec3;
    };
    return m;
  }

  /** Alpenrose in pink drifts, with a few yellow and white flowers in the open grass. */
  private flowers(
    ring: Ring,
    n: number,
    corner: Vector2,
    petals: CanvasTexture,
  ): SoftPhysicalMaterial {
    const m = new SoftPhysicalMaterial();
    m.name = 'flowers';
    m.side = DoubleSide;
    const head = attribute('tuft', 'vec4') as unknown as Node<'vec4'>;
    const at = uniform(corner).add(head.xy) as unknown as Vec2;
    const plants = this.shape.plants(at);
    const marks = this.shape.marks(at);
    const pick = hash(head.w.mul(7717));
    // Drifts of it follow the path, where walkers have kept the grass short.
    const drift = smoothstep(-0.02, 0.1, mx_noise_float(at.mul(0.13).add(31)))
      .mul(smoothstep(22, 9, marks.z))
      .mul(plants.r);
    const pink = smoothstep(0.06, 0.4, plants.g.mul(0.72).max(drift).sub(head.w.mul(0.36)));
    const wild = plants.r.mul(smoothstep(0.9, 0.93, pick)).mul(float(1).sub(pink));
    const size = mix(float(0.022), float(0.038), hash(head.w.mul(331))).mul([1, 2.2, 4.2][n]!);
    const corners = positionGeometry.xy as unknown as Vec2;
    m.positionNode = Fn(() => {
      const off = smoothstep(1.45, 1.8, marks.z);
      const near =
        ring.from > 0
          ? smoothstep(ring.from - 4, ring.from + 3, dist(at))
          : smoothstep(1.6, 3.4, dist(at));
      const far = smoothstep(ring.to + 2, ring.to - ring.to * 0.16, dist(at));
      const shown = pink
        .add(wild.mul([0.62, 0.55, 0.26][n]!))
        .mul(off)
        .mul(near)
        .mul(far);
      const lift = mix(float(0.13), float(0.3), pink.mul(hash(head.w.mul(91)))).mul(
        smoothstep(0, 0.2, shown),
      );
      const blown = this.wind(at).mul(lift).mul(0.3);
      const middle = vec3(
        at.x.add(blown.x),
        this.shape.height(at).add(lift),
        at.y.add(blown.y),
      ).toVar();
      const look = cameraPosition.sub(middle).normalize();
      const right = vec3(look.z, 0, look.x.negate()).normalize();
      const up = vec3(
        look.y.negate().mul(look.x),
        look.x.mul(look.x).add(look.z.mul(look.z)),
        look.y.negate().mul(look.z),
      ).normalize();
      return middle.add(right.mul(corners.x).add(up.mul(corners.y)).mul(size).mul(shown));
    })() as unknown as Vec3;
    const picture = texture(petals, uv());
    const rose = mix(
      vec3(0.72, 0.1, 0.26),
      vec3(0.92, 0.36, 0.52),
      varying(hash(head.w.mul(5501))),
    );
    const other = mix(
      vec3(0.95, 0.72, 0.06),
      vec3(0.92, 0.92, 0.9),
      smoothstep(0.96, 0.961, varying(pick)),
    );
    const colour = mix(other, rose, varying(smoothstep(0.02, 0.1, pink))).mul(
      picture.r.mul(0.85).add(0.3),
    ) as unknown as Vec3;
    m.colorNode = colour;
    m.opacityNode = picture.a;
    m.alphaTestNode = float(0.45);
    m.roughnessNode = float(0.8);
    m.specularIntensity = 0.15;
    // A card that is lit as the ball of petals it stands for.
    const round = uv().mul(2).sub(1);
    m.normalNode = vec3(round.x.mul(0.8), round.y.mul(0.8).add(0.25), 0.75).normalize();
    const lit = varying(marks.w);
    m.receivedShadowNode = ((shadow: Node) =>
      (shadow as unknown as Num).mul(lit)) as unknown as typeof m.receivedShadowNode;
    m.softLight = ({ lightDirection, lightColor }) => {
      const through = dot(positionViewDirection, lightDirection.negate()).clamp(0, 1).pow(2);
      return colour.mul(lightColor).mul(through.mul(0.5).add(0.22)).mul(0.318) as unknown as Vec3;
    };
    return m;
  }

  /** Whether any drift of flowers reaches a square. The few that stand alone show only close by. */
  private blooms(
    { growth, ground, metresFromPath }: PlaceFiles,
    x: number,
    z: number,
    half: number,
  ): boolean {
    const step = Math.max(half / 4, 2);
    for (let i = -half; i <= half; i += step)
      for (let j = -half; j <= half; j += step) {
        const c = Math.round(x + i - ground.west);
        const r = Math.round(-z - j - ground.south);
        if (c < 0 || r < 0 || c >= ground.wide || r >= ground.deep) continue;
        if (growth.rose[r * ground.wide + c]! > 60 || metresFromPath(x + i, z + j) < 11)
          return true;
      }
    return false;
  }

  update(camera: Vector3, files: PlaceFiles, sees: (sphere: Sphere) => boolean): void {
    for (const { ring, meshes, flowers } of this.squares) {
      let used = 0;
      const { side } = ring;
      const reach = Math.ceil(ring.to / side);
      const cx = Math.floor(camera.x / side);
      const cz = Math.floor(camera.z / side);
      const open: { x: number; z: number; away: number; rose: boolean }[] = [];
      for (let i = -reach; i <= reach; i++)
        for (let j = -reach; j <= reach; j++) {
          const x = (cx + i + 0.5) * side;
          const z = (cz + j + 0.5) * side;
          const away = Math.hypot(x - camera.x, z - camera.z);
          const half = side * 0.71;
          if (away - half > ring.to || away + half < ring.from || !files.ground.has(x, -z))
            continue;
          if (!sees(sphere.set(centre.set(x, files.heightAt(x, z) + 0.2, z), half + 0.6))) continue;
          open.push({
            x,
            z,
            away,
            rose: ring.from === 0 || (ring.from < this.bloomsTo && this.blooms(files, x, z, half)),
          });
        }
      open.sort((a, b) => a.away - b.away);
      for (const place of open) {
        const grass = meshes[used];
        const bloom = flowers[used];
        if (!grass || !bloom) break;
        used++;
        grass.corner.set(place.x - side / 2, place.z - side / 2);
        bloom.corner.copy(grass.corner);
        grass.mesh.visible = true;
        bloom.mesh.visible = place.rose;
      }
      for (let i = used; i < meshes.length; i++) {
        meshes[i]!.mesh.visible = false;
        flowers[i]!.mesh.visible = false;
      }
    }
  }
}
const sphere = new Sphere();
const centre = new Vector3();
const dist = (at: Vec2): Num => at.sub(cameraPosition.xz).length() as unknown as Num;

/** One tuft: blades that start together and lean apart. Copies stand anywhere in the square. */
function tuftGeometry(ring: Ring, count: number, seed: number): InstancedBufferGeometry {
  const next = seeded(seed);
  const points: number[] = [];
  const blades: number[] = [];
  const index: number[] = [];
  for (let b = 0; b < ring.blades; b++) {
    const lean = (b / ring.blades + next() * 0.12) * Math.PI * 2;
    const out = ring.width * 3 + next() * ring.width * 7;
    const chance = next();
    const wide = ring.width * (0.7 + next() * 0.6);
    const across = lean + Math.PI / 2 + (next() - 0.5);
    const start = points.length / 3;
    for (let p = 0; p <= ring.parts; p++) {
      const up = p / ring.parts;
      const half = (wide / 2) * (p === ring.parts ? 0 : 1 - up * 0.45);
      for (const s of p === ring.parts ? [0] : [-1, 1]) {
        points.push(
          Math.cos(lean) * out + Math.cos(across) * half * s,
          0,
          Math.sin(lean) * out + Math.sin(across) * half * s,
        );
        blades.push(lean, s, up, chance);
      }
    }
    for (let p = 0; p < ring.parts; p++) {
      const a = start + p * 2;
      if (p === ring.parts - 1) index.push(a, a + 1, a + 2);
      else index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setAttribute(
    'normal',
    new BufferAttribute(new Float32Array(points.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3),
  );
  g.setAttribute('blade', new BufferAttribute(new Float32Array(blades), 4));
  g.setIndex(index);
  scatter(g, count, ring.side, next);
  return g;
}

/** One card of painted blades, standing upright and turned by chance. */
function cardGeometry(ring: Ring, count: number, seed: number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  const w = ring.width / 2;
  g.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([-w, 0, 0, w, 0, 0, w, 0, 0, -w, 0, 0]), 3),
  );
  g.setAttribute(
    'normal',
    new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3),
  );
  g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setAttribute(
    'blade',
    new BufferAttribute(
      new Float32Array([1.57, 0, 0, 0.6, 1.57, 0, 0, 0.6, 1.57, 0, 1, 0.6, 1.57, 0, 1, 0.6]),
      4,
    ),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  scatter(g, count, ring.side, seeded(seed));
  return g;
}

function headGeometry(side: number, count: number, seed: number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setAttribute(
    'normal',
    new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3),
  );
  g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  scatter(g, count, side, seeded(seed));
  return g;
}

function scatter(
  g: InstancedBufferGeometry,
  count: number,
  side: number,
  next: () => number,
): void {
  const at = new Float32Array(count * 4);
  for (let i = 0; i < count; i++)
    at.set([next() * side, next() * side, next() * Math.PI * 2, next()], i * 4);
  g.setAttribute('tuft', new InstancedBufferAttribute(at, 4));
  g.instanceCount = count;
}

/** Blades side by side, drawn once: bright ones in front of dark ones. */
function bladePicture(): CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const c = canvas.getContext('2d')!;
  const next = seeded(23);
  const tall = canvas.height;
  for (let i = 0; i < 90; i++) {
    const shade = Math.round(80 + (i / 90) * 110 + next() * 50);
    c.fillStyle = `rgb(${shade} ${shade} ${shade})`;
    const x = size * (0.06 + next() * 0.88);
    const top = tall * (1 - (0.45 + next() * 0.53) * (1 - Math.abs(x / size - 0.5) * 0.55));
    const lean = (next() - 0.5) * size * 0.16;
    const wide = 3.2 + next() * 3.4;
    c.beginPath();
    c.moveTo(x - wide, tall);
    c.quadraticCurveTo(x - wide * 0.6 + lean * 0.25, (tall + top) / 2, x + lean, top);
    c.quadraticCurveTo(x + wide * 0.6 + lean * 0.25, (tall + top) / 2, x + wide, tall);
    c.fill();
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A ball of small petals, drawn once. */
function flowerPicture(): CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  const next = seeded(77);
  const spots = Array.from({ length: 64 }, () => {
    const r = Math.sqrt(next()) * 0.4;
    const a = next() * Math.PI * 2;
    return { x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r, r };
  }).sort((a, b) => b.r - a.r);
  for (const s of spots) {
    const shade = 150 + Math.round(next() * 70 + (0.4 - s.r) * 90 - (s.y - 0.5) * 120);
    c.fillStyle = `rgb(${shade} ${shade} ${shade})`;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + next();
      c.beginPath();
      c.ellipse(
        (s.x + Math.cos(a) * 0.035) * size,
        (s.y + Math.sin(a) * 0.035) * size,
        size * 0.042,
        size * 0.027,
        a,
        0,
        7,
      );
      c.fill();
    }
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
