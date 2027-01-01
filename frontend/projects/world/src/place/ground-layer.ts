// The ground around the camera: rings of squares that double in size, bent to the real heights, with the gravel path on top.
import {
  attribute,
  dot,
  float,
  Fn,
  Loop,
  mix,
  mx_noise_float,
  normalize,
  positionWorld,
  select,
  smoothstep,
  texture,
  transformNormalToView,
  uniform,
  uniformArray,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  Group,
  LinearFilter,
  Mesh,
  MeshStandardNodeMaterial,
  RedFormat,
  Sphere,
  Vector3,
  Vector4,
} from 'three/webgpu';
import type { GroundShape } from './ground-shape';
import type { PlaceFiles } from './place-files';

type Num = Node<'float'>;
type Vec2 = Node<'vec2'>;
type Vec3 = Node<'vec3'>;

/** How many feet at once can darken the path under them. */
const FEET = 24;

/** A quarter of a ring of squares. Without `hollow` it is a quarter of a full square. */
function quarter(cells: number, hollow: boolean, sx: number, sz: number): BufferGeometry {
  const half = cells / 2;
  const points: number[] = [];
  const index: number[] = [];
  const row = half + 1;
  for (let z = 0; z <= half; z++) for (let x = 0; x <= half; x++) points.push(x * sx, 0, z * sz);
  const open = half / 2 - 1;
  for (let z = 0; z < half; z++)
    for (let x = 0; x < half; x++) {
      if (hollow && x < open && z < open) continue;
      const a = z * row + x;
      const turned = sx * sz > 0;
      const square = [a, a + row, a + 1, a + 1, a + row, a + row + 1];
      if (!turned) square.reverse();
      index.push(...square);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setIndex(index);
  return g;
}

export class GroundLayer {
  readonly object = new Group();
  private readonly rings: { meshes: Mesh[]; cell: number; origin: Vector3 }[] = [];
  private readonly feet: Vector4[] = Array.from({ length: FEET }, () => new Vector4(0, -999, 0, 0));

  constructor(
    private readonly files: PlaceFiles,
    shape: GroundShape,
    { cells = 96, first = 0.5 }: { cells?: number; first?: number } = {},
  ) {
    this.object.name = 'ground';
    this.wood = woodland(files);
    const quarters = (hollow: boolean): BufferGeometry[] =>
      [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ].map(([x, z]) => quarter(cells, hollow, x!, z!));
    const full = quarters(false);
    const open = quarters(true);
    for (let cell = first; cell === first || (cell * cells) / 4 < 1750; cell *= 2) {
      const origin = new Vector3();
      const material = this.material(shape, cell, cells, origin);
      const meshes = (cell === first ? full : open).map((geometry) => {
        const mesh = new Mesh(geometry.clone(), material);
        mesh.geometry.boundingSphere = new Sphere(new Vector3(), 1e6);
        mesh.receiveShadow = true;
        return mesh;
      });
      this.object.add(...meshes);
      this.rings.push({ meshes, cell, origin });
    }
    this.cells = cells;
  }

  private readonly cells: number;
  private readonly wood: Wood;

  private material(
    shape: GroundShape,
    cell: number,
    cells: number,
    origin: Vector3,
  ): MeshStandardNodeMaterial {
    const m = new MeshStandardNodeMaterial();
    m.name = 'ground';
    const corner = uniform(origin);
    const at = attribute('position', 'vec3') as unknown as Vec3;
    const flat = Fn(() => {
      // Towards the ring's edge every second point slides onto its neighbour, so that rings meet without a gap.
      const out = at.x
        .abs()
        .max(at.z.abs())
        .div(cells / 2);
      const slide = smoothstep(0.62, 0.86, out);
      const odd = vec2(at.x.abs().mod(2), at.z.abs().mod(2));
      const kept = vec2(at.x, at.z).sub(odd.mul(vec2(at.x.sign(), at.z.sign())).mul(slide));
      const own = corner.xz.add(vec2(at.x, at.z).mul(cell)).toVar();
      const rim = shape.within(own as unknown as Vec2);
      // Beyond the land points wait on its rim. If they slid there too, they would stand up as a wall.
      const beyond = own.sub(rim).abs().dot(vec2(1, 1)).greaterThan(0.01);
      return select(beyond, rim, shape.within(corner.xz.add(kept.mul(cell)) as unknown as Vec2));
    })() as unknown as Vec2;
    const xz = flat.toVar();
    m.positionNode = vec3(xz.x, shape.height(xz), xz.y);
    const here = positionWorld.xz as unknown as Vec2;
    const marks = shape.marks(here).toVar();
    const surface = this.surface(shape, here, marks);
    m.colorNode = surface.colour;
    m.roughnessNode = surface.rough;
    m.normalNode = transformNormalToView(surface.normal);
    m.aoNode = surface.open;
    // What the mountains shade gets light from the sky alone.
    m.receivedShadowNode = ((shadow: Node) =>
      (shadow as unknown as Num).mul(varying(marks.w))) as unknown as typeof m.receivedShadowNode;
    return m;
  }

  private surface(
    shape: GroundShape,
    here: Vec2,
    marks: Node<'vec4'>,
  ): { colour: Vec3; rough: Num; normal: Vec3; open: Num } {
    const f = this.files;
    const broad = mx_noise_float(here.mul(0.33)) as unknown as Num;
    const small = mx_noise_float(here.mul(2.1)) as unknown as Num;
    const tiny = mx_noise_float(here.mul(9)) as unknown as Num;
    const plants = shape.plants(here).toVar();
    const edge = marks.z.add(broad.mul(0.16)).add(small.mul(0.14));
    const path = smoothstep(1.42, 1.12, edge).mul(shape.fine(here)).toVar() as unknown as Num;
    const verge = smoothstep(2.1, 1.2, edge).toVar() as unknown as Num;
    const stones = texture(f.gravel, here.mul(0.62)).rgb;
    const larger = texture(f.gravel, here.mul(0.171).add(vec2(0.37, 0.61))).rgb;
    const pale = stones
      .mul(0.62)
      .add(larger.mul(0.38))
      .mul(vec3(1.42, 1.37, 1.3));
    // Feet have worn the middle smooth and bright, and loose stones lie at the sides.
    const worn = smoothstep(0.85, 0.1, marks.z.add(broad.mul(0.3)));
    const gravel = mix(pale.mul(0.86), pale.mul(vec3(1.1, 1.08, 1.05)), worn).mul(
      broad.mul(0.1).add(1),
    );
    const photo = shape.photo(here);
    // The photo is from a dry midday. Between the blades the ground is dark and green.
    const lush = mx_noise_float(here.mul(0.21)).mul(0.5).add(0.5);
    const turf = mix(vec3(0.1, 0.155, 0.032), vec3(0.235, 0.255, 0.065), lush);
    const own = mix(turf, photo.mul(vec3(0.92, 1, 0.62)), 0.42).mul(0.84);
    const earth = mix(photo.mul(vec3(1, 0.96, 0.78)), own, plants.r.mul(0.92)).mul(
      small.mul(0.16).add(tiny.mul(0.2)).add(0.92),
    );
    // Away from the path, bare steep ground is grass with grey rock breaking through, not sand.
    const steep = smoothstep(0.3, 0.75, marks.xy.length());
    const wild = smoothstep(8, 15.5, marks.z);
    const crag = mx_noise_float(here.mul(0.055))
      .add(mx_noise_float(here.mul(0.23)).mul(0.6))
      .add(small.mul(0.3))
      .add(steep.mul(0.5).sub(0.24));
    const rock = mix(vec3(0.15, 0.155, 0.15), vec3(0.23, 0.235, 0.225), tiny.mul(0.5).add(0.5));
    const grown = mix(turf.mul(0.72), rock, smoothstep(0.3, 0.62, crag));
    const open = mix(
      earth,
      grown,
      wild.mul(plants.r.mul(shape.fine(here)).mul(0.6).oneMinus()).mul(0.9),
    );
    // Under the trees lie needles, moss and shade, which a photo from above cannot show.
    const wood = texture(this.wood.picture, this.wood.at(here)).r.add(small.mul(0.18)).clamp(0, 1);
    const litter = mix(vec3(0.058, 0.07, 0.03), vec3(0.045, 0.088, 0.027), lush);
    const floor = mix(open, litter.mul(small.mul(0.3).add(1)), wood.mul(0.9));
    const dusty = mix(floor, pale.mul(0.62), verge.mul(0.55));
    const colour = mix(dusty, gravel, path);
    const grain = texture(f.gravelNormal, here.mul(0.62))
      .xy.mul(2)
      .sub(1)
      .mul(mix(float(0.35), float(0.95), path));
    const normal = normalize(vec3(marks.x.negate().add(grain.x), 1, marks.y.add(grain.y.negate())));
    return {
      colour: colour as unknown as Vec3,
      rough: mix(float(0.95), float(0.9), path) as unknown as Num,
      normal: normal as unknown as Vec3,
      open: this.underFeet() as unknown as Num,
    };
  }

  /** The dark that gathers under a shoe as it comes down. */
  private underFeet(): Num {
    const feet = uniformArray(this.feet, 'vec4');
    return Fn(() => {
      const open = float(1).toVar();
      Loop(FEET, ({ i }) => {
        const foot = feet.element(i) as unknown as Node<'vec4'>;
        const off = positionWorld.sub(foot.xyz);
        const near = dot(off, off).mul(30).add(1);
        open.mulAssign(float(1).sub(foot.w.div(near.mul(near))));
      });
      return open;
    })() as unknown as Num;
  }

  /** Where shoes are, and how near the ground, from 0 to 1. */
  setFeet(feet: readonly { x: number; y: number; z: number; weight: number }[]): void {
    this.feet.forEach((f, i) => {
      const foot = feet[i];
      if (foot) f.set(foot.x, foot.y, foot.z, foot.weight * 0.72);
      else f.set(0, -999, 0, 0);
    });
  }

  update(camera: Vector3, sees: (sphere: Sphere) => boolean): void {
    for (const ring of this.rings) {
      const snap = ring.cell * 2;
      ring.origin.set(Math.round(camera.x / snap) * snap, 0, Math.round(camera.z / snap) * snap);
      const reach = (this.cells / 4) * ring.cell;
      ring.meshes.forEach((mesh, i) => {
        const x = ring.origin.x + (i % 2 === 0 ? reach : -reach);
        const z = ring.origin.z + (i < 2 ? reach : -reach);
        mesh.visible = sees(sphere.set(centre.set(x, this.files.heightAt(x, z), z), reach * 1.9));
      });
    }
  }
}
const sphere = new Sphere();
const centre = new Vector3();

interface Wood {
  readonly picture: DataTexture;
  at(here: Vec2): Vec2;
}

/** Where tree crowns cover the ground, drawn once from the real trees. */
function woodland({ land, trees }: PlaceFiles): Wood {
  const size = 768;
  const wide = (land.wide - 1) * land.cell;
  const deep = (land.deep - 1) * land.cell;
  const north = land.south + deep;
  const cover = new Uint8Array(size * size);
  for (let i = 0; i < trees.length; i += 4) {
    const u = ((trees[i]! - land.west) / wide) * size;
    const v = ((trees[i + 2]! + north) / deep) * size;
    const reach = ((trees[i + 3]! * 0.46 + 1.6) / wide) * size + 0.6;
    for (let y = Math.max(0, Math.ceil(v - reach)); y < Math.min(size, v + reach); y++)
      for (let x = Math.max(0, Math.ceil(u - reach)); x < Math.min(size, u + reach); x++) {
        const near = 1 - Math.hypot(x - u, y - v) / reach;
        const k = y * size + x;
        if (near > 0) cover[k] = Math.min(255, cover[k]! + near * 380);
      }
  }
  const picture = new DataTexture(cover, size, size, RedFormat);
  picture.magFilter = picture.minFilter = LinearFilter;
  picture.needsUpdate = true;
  return {
    picture,
    at: (here) =>
      vec2(here.x.sub(land.west).div(wide), here.y.add(north).div(deep)) as unknown as Vec2,
  };
}
