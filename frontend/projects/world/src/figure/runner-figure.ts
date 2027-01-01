// One runner: a skinned figure in three levels of detail on one skeleton, moved by how far its stride has come and never by time.
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { color } from 'three/tsl';
import type { Bone, Material, MeshStandardMaterial, Node, Object3D, Skeleton } from 'three/webgpu';
import {
  AnimationMixer,
  BufferAttribute,
  BufferGeometry,
  Euler,
  Group,
  MathUtils,
  Quaternion,
  SkinnedMesh,
  Sphere,
  Vector3,
} from 'three/webgpu';
import type { HairLook } from './figure-materials';
import {
  browMaterial,
  eyeMaterial,
  farMaterial,
  hairMaterial,
  kitMaterial,
  shoeMaterial,
  skinMaterial,
  strandMaterial,
  tailMaterial,
  teethMaterial,
} from './figure-materials';
import type { FaceLife } from './face-life';
import { lifeAt } from './face-life';
import { growRibbons, growTail } from './strand-hair';

/** What a runner's file says about itself (tools/blender/runners/build.py). */
export interface RunnerFacts {
  readonly name: string;
  /** The speed at which the baked stride does not slide, and how long that stride takes. */
  readonly metresPerSecond: number;
  readonly strideSeconds: number;
  readonly height: number;
  readonly hair: HairLook;
}

export type Detail = 'close' | 'middle' | 'distant';

/** Metres of hair that a full mark stands for (tools/blender/runners/hair.py). */
const LONGEST = 0.08;
const SIDEWAYS = new Vector3(1, 0, 0);

/** Ribbons of strands on a head and on a beard, where a device grows all its hair. */
const RIBBONS = { hair: 9500, beard: 5200 };
const SHAPES = ['blink', 'breathe', 'effort'] as const;

const turn = new Quaternion();
const gaze = new Euler();

export class RunnerFigure {
  /** Stand it on the path at the runner's place, facing the way they run: local -z is ahead. */
  readonly object = new Group();
  readonly facts: RunnerFacts;
  private readonly pitch = new Group();
  /** Whether single strands grow over the layers. */
  private readonly ribbons: boolean;
  private readonly mixer: AnimationMixer;
  private readonly stride: { time: number; seconds: number };
  private readonly parts: Record<Detail, Object3D[]> = { close: [], middle: [], distant: [] };
  private readonly back: Bone | undefined;
  private readonly materials: Material[] = [];
  private readonly faces: { mesh: SkinnedMesh; at: Record<(typeof SHAPES)[number], number> }[] = [];
  private readonly eyes: { bone: Bone; rest: Quaternion }[] = [];
  /** A face that someone holds, whatever the stride says. */
  held: Partial<FaceLife> = {};
  private level: Detail | null = null;

  constructor(
    file: GLTF,
    /** From 0 to 1: how many of its layers of hair to grow. */
    hair = 1,
  ) {
    this.facts = file.asset.extras as RunnerFacts;
    this.ribbons = hair >= 0.4;
    const figure = clone(file.scene);
    this.pitch.add(figure);
    this.object.add(this.pitch);
    this.object.name = this.facts.name;
    const hue = color(this.facts.hair.colour) as unknown as Node<'vec3'>;
    const skinned: SkinnedMesh[] = [];
    figure.traverse((o) => {
      if (o instanceof SkinnedMesh) skinned.push(o);
    });
    let skeleton: Skeleton | null = null;
    for (const mesh of skinned) {
      // One skeleton for every part, so its matrices are worked out once a frame.
      if (skeleton) mesh.bind(skeleton, mesh.bindMatrix);
      else skeleton = mesh.skeleton;
      const detail: Detail =
        mesh.name === 'middle' || mesh.name === 'distant' ? mesh.name : 'close';
      const tail = mesh.name === 'tail' && this.ribbons ? this.tail(mesh, hue) : null;
      this.parts[detail].push(tail ?? mesh);
      if (tail) mesh.visible = false;
      const shapes = mesh.morphTargetDictionary;
      if (shapes && 'blink' in shapes)
        this.faces.push({
          mesh,
          at: { blink: shapes['blink']!, breathe: shapes['breathe']!, effort: shapes['effort']! },
        });
      if ((mesh.name === 'hair' || mesh.name === 'beard') && this.ribbons)
        this.parts.close.push(this.strands(mesh, mesh.name === 'beard', hair, hue));
      if (mesh.name === 'hair' || mesh.name === 'beard')
        growHair(
          mesh,
          mesh.name === 'beard'
            ? { ...this.facts.hair, layers: Math.ceil(7 * hair), lean: 0.35 }
            : { ...this.facts.hair, layers: Math.ceil(this.facts.hair.layers * hair) },
          this.ribbons ? 0.6 : 1,
        );
      mesh.material = this.dress(mesh.material as MeshStandardMaterial, hue);
      // The bones move a runner no further from their own middle than this.
      mesh.boundingSphere = new Sphere(new Vector3(0, 0.9, 0), 1.5);
      mesh.castShadow = !['hair', 'beard', 'brows', 'lashes', 'eyes', 'teeth'].includes(mesh.name);
      mesh.receiveShadow = true;
    }
    for (const bone of skeleton?.bones ?? [])
      if (bone.name.endsWith('Eye')) this.eyes.push({ bone, rest: bone.quaternion.clone() });
    this.back = skeleton?.bones.find((b) => b.name === 'LowerBack');
    this.mixer = new AnimationMixer(figure);
    const clip = file.animations[0]!;
    const action = this.mixer.clipAction(clip);
    action.play();
    this.stride = {
      seconds: clip.duration,
      get time() {
        return action.time;
      },
      set time(t: number) {
        action.time = t;
      },
    };
    this.show('close');
  }

  /** Ribbons of strands over the layers, which then only keep the scalp from showing. */
  private strands(
    scalp: SkinnedMesh,
    beard: boolean,
    share: number,
    hue: Node<'vec3'>,
  ): SkinnedMesh {
    const { curl, pulled, lean } = this.facts.hair;
    const grown = growRibbons(
      scalp,
      {
        curl: beard ? 0.5 : curl,
        pulled: !beard && pulled,
        lean: beard ? 0.45 : lean,
        beard,
        most: Math.round((beard ? RIBBONS.beard : RIBBONS.hair) * share),
      },
      this.facts.name.length * 97 + (beard ? 5 : 0),
    );
    return this.lay(grown, scalp, strandMaterial(this.facts.hair, hue, beard));
  }

  /** A ponytail or a braid of single strands, instead of the painted one in the file. */
  private tail(painted: SkinnedMesh, hue: Node<'vec3'>): SkinnedMesh | null {
    const { tail } = this.facts.hair;
    const grown = growTail(painted.skeleton, tail ?? 'loose', this.facts.name.length * 131);
    if (!grown) return null;
    const material = strandMaterial(this.facts.hair, hue);
    material.name = 'tail-strands';
    const mesh = this.lay(grown, painted, material);
    mesh.castShadow = true;
    return mesh;
  }

  /** Ribbons as a part of the figure, on the bones of the part they grow from. */
  private lay(grown: BufferGeometry, from: SkinnedMesh, material: Material): SkinnedMesh {
    this.materials.push(material);
    const mesh = new SkinnedMesh(grown, material);
    mesh.name = material.name;
    mesh.bind(from.skeleton, from.bindMatrix);
    mesh.boundingSphere = new Sphere(new Vector3(0, 0.9, 0), 1.5);
    mesh.receiveShadow = true;
    from.parent!.add(mesh);
    return mesh;
  }

  private dress(source: MeshStandardMaterial, hue: Node<'vec3'>): Material {
    const made = this.materials.find((m) => m.name === source.name);
    if (made) return made;
    const material = this.make(source, hue);
    material.name = source.name;
    this.materials.push(material);
    return material;
  }

  private make(source: MeshStandardMaterial, hue: Node<'vec3'>): Material {
    switch (source.name) {
      case 'skin':
        return skinMaterial(source);
      case 'kit':
        return kitMaterial(source);
      case 'shoe':
        return shoeMaterial(source);
      case 'hair':
        return hairMaterial(this.facts.hair, hue, false, this.ribbons);
      case 'beard':
        return hairMaterial(this.facts.hair, hue, true, this.ribbons);
      case 'tail':
        return tailMaterial(source, hue);
      case 'eyes':
        return eyeMaterial(source);
      case 'teeth':
        return teethMaterial(source);
      case 'far':
        return farMaterial(source);
      default:
        return browMaterial(source);
    }
  }

  /** From close, every part throws its own shadow. */
  show(detail: Detail): void {
    if (detail === this.level) return;
    this.level = detail;
    for (const [level, parts] of Object.entries(this.parts))
      for (const part of parts) part.visible = level === detail;
  }

  get detail(): Detail | null {
    return this.level;
  }

  /** Sets the face to what it does at a moment of the run. */
  private live(strides: number): void {
    const life = { ...lifeAt(strides, this.facts.name), ...this.held };
    for (const { mesh, at } of this.faces)
      for (const shape of SHAPES) mesh.morphTargetInfluences![at[shape]] = life[shape];
    for (const { bone, rest } of this.eyes)
      bone.quaternion.copy(rest).multiply(turn.setFromEuler(gaze.set(-life.pitch, life.yaw, 0)));
  }

  /**
   * Puts the figure at a moment of its run, counted in strides, on ground that rises by `gradient` metres a metre ahead. The feet
   * follow the ground and the back stays near upright, leaning a little into a climb and a little back on a descent.
   */
  pose(stride: number, gradient = 0): void {
    this.stride.time = (((stride % 1) + 1) % 1) * this.stride.seconds;
    this.mixer.update(0);
    this.live(stride);
    const slope = Math.atan(MathUtils.clamp(gradient, -0.35, 0.35));
    this.pitch.rotation.x = slope;
    if (this.back) {
      const upright = -slope * (slope > 0 ? 1.25 : 0.85);
      this.back.parent!.getWorldQuaternion(turn).invert();
      // About the runner's own left-right axis, whichever way the bone lies.
      const axis = SIDEWAYS.clone()
        .applyQuaternion(this.object.getWorldQuaternion(new Quaternion()))
        .applyQuaternion(turn);
      this.back.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis, upright));
    }
  }

  /** Strides in one second at a speed: the baked stride played faster or slower, so that no foot slides. */
  stridesPerSecond(metresPerSecond: number): number {
    return metresPerSecond / (this.facts.metresPerSecond * this.facts.strideSeconds);
  }

  dispose(): void {
    this.mixer.stopAllAction();
    for (const material of this.materials) material.dispose();
    this.object.removeFromParent();
  }
}

/** Grows layers of strands from the scalp in the file: each one further along the normal and the way the hair lies. */
function growHair(mesh: SkinnedMesh, look: HairLook, tall = 1): void {
  const scalp = mesh.geometry;
  const count = scalp.getAttribute('position').count;
  const grown = new BufferGeometry();
  const layers = look.layers;
  const read = (name: string, size: number): Float32Array => {
    const a = scalp.getAttribute(name);
    const out = new Float32Array(count * size);
    for (let i = 0; i < count; i++)
      for (let c = 0; c < size; c++) out[i * size + c] = a.getComponent(i, c);
    return out;
  };
  const position = read('position', 3);
  const normal = read('normal', 3);
  const flow = read('tangent', 3);
  const marks = read('color', 4);
  // Positions are stored as parts of one box, which the bones' inverse matrices undo. Grow in metres through that.
  const e = mesh.skeleton.boneInverses[0]!.elements;
  const metres = 1 / Math.hypot(e[0], e[1], e[2]);
  const points = new Float32Array(count * 3 * layers);
  const normals = new Float32Array(count * 3 * layers);
  const colours = new Float32Array(count * 4 * layers);
  for (let l = 0; l < layers; l++) {
    const t = (l + 0.35) / layers;
    const rise = Math.sqrt(Math.max(1 - look.lean * look.lean * t * 0.5, 0.2));
    for (let i = 0; i < count; i++) {
      const length = (marks[i * 4] ?? 0) * LONGEST * t * tall;
      const to = (l * count + i) * 3;
      for (let c = 0; c < 3; c++) {
        const n = normal[i * 3 + c] ?? 0;
        const f = flow[i * 3 + c] ?? 0;
        points[to + c] =
          (position[i * 3 + c] ?? 0) +
          (n * (length * rise + 0.0004) + f * length * t * look.lean) * metres;
        normals[to + c] = n + f * look.lean * 0.3;
      }
      const at = (l * count + i) * 4;
      colours[at] = t;
      colours[at + 1] = marks[i * 4 + 1] ?? 0;
      colours[at + 2] = marks[i * 4] ?? 0;
      colours[at + 3] = 1;
    }
  }
  const again = (array: Float32Array, size: number): BufferAttribute => {
    const out = new Float32Array(array.length * layers);
    for (let l = 0; l < layers; l++) out.set(array, l * array.length);
    return new BufferAttribute(out, size);
  };
  grown.setAttribute('position', new BufferAttribute(points, 3));
  grown.setAttribute('normal', new BufferAttribute(normals, 3));
  grown.setAttribute('color', new BufferAttribute(colours, 4));
  grown.setAttribute('uv', again(read('uv', 2), 2));
  grown.setAttribute('tangent', again(read('tangent', 4), 4));
  grown.setAttribute('skinWeight', again(read('skinWeight', 4), 4));
  const joints = new Uint16Array(count * 4 * layers);
  const bones = scalp.getAttribute('skinIndex');
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < count; i++)
      for (let c = 0; c < 4; c++) joints[(l * count + i) * 4 + c] = bones.getComponent(i, c);
  grown.setAttribute('skinIndex', new BufferAttribute(joints, 4));
  const faces = scalp.getIndex()!;
  const index = new Uint32Array(faces.count * layers);
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < faces.count; i++) index[l * faces.count + i] = faces.getX(i) + l * count;
  grown.setIndex(new BufferAttribute(index, 1));
  mesh.geometry = grown;
}
