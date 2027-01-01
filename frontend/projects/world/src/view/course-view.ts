// The picture of a race at one moment: the place, the runners where they are, and the camera for a shot. Nothing in here keeps
// time. Whoever calls draw() says what second it is, so a frozen moment always gives the same picture.
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cameraPosition, float, fog, mrt, positionWorld, vec3 } from 'three/tsl';
import type {
  Bone,
  Material,
  MeshStandardMaterial,
  MeshStandardNodeMaterial,
  Node,
  Object3D,
} from 'three/webgpu';
import {
  AgXToneMapping,
  Color,
  Frustum,
  Matrix4,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  Vector3,
  WebGPURenderer,
} from 'three/webgpu';
import type { CameraWish, Point, Shot } from '../camera/shots';
import { clearWish } from '../camera/clear-view';
import { otherSide, overHill, shotWish } from '../camera/shots';
import { loadRunner } from '../figure/runner-files';
import type { RunnerFacts } from '../figure/runner-figure';
import { RunnerFigure } from '../figure/runner-figure';
import { Air } from '../place/air';
import { CoursePath } from '../place/course-path';
import { FinishLayer } from '../place/finish-layer';
import { FarLayer } from '../place/far-layer';
import { GroundLayer } from '../place/ground-layer';
import { GroundShape } from '../place/ground-shape';
import { HousesLayer } from '../place/houses-layer';
import { MeadowLayer } from '../place/meadow-layer';
import type { PlaceFiles } from '../place/place-files';
import { loadPlace } from '../place/place-files';
import { StonesLayer } from '../place/stones-layer';
import { TreesLayer } from '../place/trees-layer';
import { WaterLayer } from '../place/water-layer';
import { Sun, SUN_STRENGTH } from './light';
import { Picture } from './picture';
import type { Tier, TierFacts } from './tiers';
import { TIER_FACTS } from './tiers';

/** A runner at one moment. */
export interface RunnerNow {
  readonly id: string;
  /** Which of the built people this is, by file name. */
  readonly person: string;
  /** Metres along the path, and metres right of its middle. */
  readonly metres: number;
  readonly lateral: number;
  /** An earlier run of yours: light falls through them. */
  readonly ghost?: boolean;
}

export interface Moment {
  /** Scene time: wind and water move by it. */
  readonly seconds: number;
  /** Time since the last picture, or 0 when this one stands alone. */
  readonly passed: number;
  readonly runners: readonly RunnerNow[];
  readonly you: string;
  readonly shot: Shot;
  /** Metres along the path where the race ends, when it ends on this stretch. */
  readonly finish?: number | null;
  /** Fly from the last shot instead of cutting. */
  readonly glide?: boolean;
  /** Nothing but the one steady camera, for a runner who asked for less motion. */
  readonly still?: boolean;
}

export interface ViewChoices {
  readonly tier: Tier;
  readonly people: readonly string[];
  /** Where `place/` and `runners/` are. */
  readonly assets: string;
  /** Draw with WebGL 2 even where WebGPU is there. */
  readonly webgl?: boolean;
}

interface Person {
  readonly figure: RunnerFigure;
  readonly feet: Bone[];
}

/** How much of the sky's light each part takes. Light thrown back by the path comes on top. */
const ENVIRONMENT: Readonly<Record<string, number>> = {
  skin: 2.1,
  shoe: 2,
  hair: 1.7,
  strands: 1.7,
  beard: 1.8,
  'beard-strands': 1.8,
  eyes: 1.1,
  far: 1.7,
};
const GLIDE_SECONDS = 1.7;

export class CourseView {
  readonly path: CoursePath;
  /** Settles when every runner has arrived, or could not be loaded and is left out. */
  everyone: Promise<unknown> = Promise.resolve();
  private readonly people = new Map<string, Person>();
  private readonly frustum = new Frustum();
  private readonly seenFrom = new Matrix4();
  private readonly sees = (sphere: Sphere): boolean => this.frustum.intersectsSphere(sphere);
  private shot: Shot | null = null;
  private mirrored = false;
  private from: CameraWish | null = null;
  private since = 0;
  private lens = 0;
  private last: CameraWish | null = null;
  private readonly aside: [number, number] = [0, 0];

  static async open(host: HTMLElement, choices: ViewChoices): Promise<CourseView> {
    const facts = TIER_FACTS[choices.tier];
    const renderer = new WebGPURenderer({
      antialias: false,
      forceWebGL: choices.webgl ?? false,
      powerPreference: 'high-performance',
      trackTimestamp: false,
    });
    const stones = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(`${choices.assets}/place/rocks.glb`);
    const loading = Promise.all([
      loadPlace(`${choices.assets}/place`),
      stones,
      loadRunner(`${choices.assets}/runners/${choices.people[0]}.glb`),
      renderer.init(),
    ]);
    const [files, rocks, first] = await loading.catch((error: unknown) => {
      renderer.dispose();
      throw error;
    });
    const cast = new Map([[choices.people[0]!, first]]);
    const view = new CourseView(host, renderer, files, rocks, cast, facts);
    // The first picture waits for the place and the first runner. The others join as their files arrive.
    view.everyone = Promise.all(
      choices.people.slice(1).map(async (name) => {
        const file = await loadRunner(`${choices.assets}/runners/${name}.glb`).catch(() => null);
        if (file) cast.set(name, file);
      }),
    );
    return view;
  }

  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(40, 16 / 9, 0.12, 90000);
  private readonly picture: Picture;
  private readonly sun: Sun;
  private readonly ground: GroundLayer;
  private readonly meadow: MeadowLayer;
  private readonly trees: TreesLayer;
  private readonly stones: StonesLayer;
  private readonly water: WaterLayer;
  private readonly finish: FinishLayer;
  private readonly watcher: ResizeObserver;

  private constructor(
    private readonly host: HTMLElement,
    readonly renderer: WebGPURenderer,
    readonly files: PlaceFiles,
    rocks: Awaited<ReturnType<GLTFLoader['loadAsync']>>,
    private readonly cast: ReadonlyMap<string, GLTF>,
    readonly tier: TierFacts,
  ) {
    const { scene } = this;
    renderer.toneMapping = AgXToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.info.autoReset = false;
    this.path = new CoursePath(files.course);
    const air = new Air(files);
    const shape = new GroundShape(files);
    this.sun = new Sun(air.sunward, tier.shadows);
    this.ground = new GroundLayer(files, shape, { cells: tier.ground });
    this.meadow = new MeadowLayer(shape, tier.meadow);
    this.trees = new TreesLayer(files, shape, air.sunward, tier.trees);
    this.stones = new StonesLayer(files, this.path, rocks, tier.stones);
    this.water = new WaterLayer(files, shape, air, { strength: SUN_STRENGTH });
    this.finish = new FinishLayer(files, this.path);
    const far = new FarLayer(files, air.sunward);
    far.sun.value.copy(this.sun.light.color).multiplyScalar(SUN_STRENGTH / Math.PI);
    scene.add(
      air.dome(),
      far.object,
      this.ground.object,
      this.meadow.object,
      this.trees.object,
      this.stones.object,
      this.water.object,
      this.finish.object,
      new HousesLayer(files).object,
    );
    this.plainEdges(scene);
    scene.add(this.sun.light, this.sun.light.target);
    const away = positionWorld.sub(cameraPosition) as unknown as Node<'vec3'>;
    scene.fogNode = fog(air.haze(away) as never, air.thickness() as never);
    const around = new PMREMGenerator(renderer);
    scene.environment = around.fromScene(air.surroundings(), 0.02).texture;
    scene.environmentIntensity = 0.62;
    scene.background = new Color(0x000000);
    this.picture = new Picture(renderer, scene, this.camera, tier);
    host.append(renderer.domElement);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
    this.watcher = new ResizeObserver(() => this.fit());
    this.watcher.observe(host);
    this.fit();
  }

  /** Soft edges of leaves and hair need several samples for each pixel. With one they would get a dark outline. */
  private plainEdges(under: Object3D): void {
    if (this.tier.samples > 0) return;
    under.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const m = o.material as MeshStandardNodeMaterial;
      if (m.alphaToCoverage && !m.alphaTestNode) m.alphaTest = 0.45;
      m.alphaToCoverage = false;
    });
  }

  /** Dresses a figure for a runner the first time they are seen. */
  private join(runner: RunnerNow): Person | null {
    const file = this.cast.get(runner.person);
    if (!file) return null;
    const figure = new RunnerFigure(file, this.tier.hair);
    const feet: Bone[] = [];
    figure.object.traverse((o: Object3D) => {
      if ((o as Bone).isBone && /^(Left|Right)(Foot|ToeBase)$/.test(o.name)) feet.push(o as Bone);
      if (this.tier.blur && o instanceof Mesh)
        (o.material as Material & { mrtNode: unknown }).mrtNode = mrt({
          mark: float(1) as unknown as Node,
        });
      // Light thrown back by the pale path and the meadow lifts faces that run away from the sun.
      if (o instanceof Mesh)
        Object.assign(o.material as MeshStandardMaterial, {
          envMap: this.scene.environment,
          envMapIntensity: ENVIRONMENT[(o.material as Material).name] ?? 1,
        });
    });
    this.plainEdges(figure.object);
    figure.object.visible = false;
    this.scene.add(figure.object);
    if (runner.ghost)
      figure.object.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.castShadow = false;
        const light = o.material as MeshStandardNodeMaterial;
        light.transparent = true;
        light.opacityNode = float(0.42);
        light.emissiveNode = vec3(0.05, 0.2, 0.32);
      });
    const person = { figure, feet };
    this.people.set(runner.id, person);
    return person;
  }

  /** How many runners are drawn. */
  get figures(): number {
    return [...this.people.values()].filter((p) => p.figure.object.visible).length;
  }

  /** Metres along the path of the finish that is drawn, or null. */
  get finishAt(): number | null {
    return this.finish.at;
  }

  private share = 1;
  /** Draws fewer pixels, from 0.5 to 1, to hold the frame rate. */
  scale(share: number): void {
    this.share = share;
    this.fit();
  }

  private fit(): void {
    const wide = Math.max(this.host.clientWidth, 2);
    const tall = Math.max(this.host.clientHeight, 2);
    this.renderer.setPixelRatio(
      Math.min(globalThis.devicePixelRatio || 1, this.tier.pixels) * this.share,
    );
    this.renderer.setSize(wide, tall, false);
    this.camera.aspect = wide / tall;
    this.camera.updateProjectionMatrix();
    this.sun.refit(this.camera);
    this.lens = 0;
    this.picture.cut();
  }

  /** Forgets the last shot, so that the next picture stands alone. */
  cut(): void {
    this.shot = null;
    this.from = null;
    this.last = null;
    this.picture.cut();
  }

  draw(moment: Moment): void {
    const you = moment.runners.find((r) => r.id === moment.you) ?? moment.runners[0];
    if (!you) return;
    this.renderer.info.reset();
    this.look(moment, you);
    const { position } = this.camera;
    this.camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(
      this.seenFrom.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse),
      this.camera.coordinateSystem,
    );
    this.place(moment, you);
    const end = moment.finish ?? null;
    // Too far off to read, it is left out.
    this.finish.stand(end !== null && Math.abs(end - you.metres) < 160 ? end : null);
    this.ground.update(position, this.sees);
    this.meadow.update(position, this.files, this.sees);
    const at = this.path.beside(you.metres, you.lateral);
    this.trees.update(position, spot.set(at.x, at.y + 1, at.z), this.sees);
    this.stones.update(position, this.tier.stones < 0.3 ? 30 : 120);
    this.meadow.time.value =
      this.trees.time.value =
      this.water.time.value =
      this.finish.time.value =
        moment.seconds;
    // From above the meadow would smear into streaks, and nothing else rushes past.
    this.picture.draw(moment.passed, moment.shot === 'sky' ? 1 / 170 : undefined);
  }

  private look(moment: Moment, you: RunnerNow): void {
    const height =
      (this.cast.get(you.person)?.asset.extras as RunnerFacts | undefined)?.height ?? 1.75;
    const ahead = moment.runners
      .filter((r) => r.id !== you.id && r.metres > you.metres)
      .sort((a, b) => a.metres - b.metres)[0];
    const near = ahead && ahead.metres - you.metres < 14 ? ahead : null;
    const subject = {
      path: this.path,
      distance: you.metres,
      lateral: you.lateral,
      height,
      rival: near ? { distance: near.metres, lateral: near.lateral } : null,
      aspect: this.camera.aspect,
    };
    // Chosen once for each shot: to change sides in the middle would sweep across the runner.
    if (moment.shot !== this.shot)
      this.mirrored =
        moment.shot === 'sky'
          ? overHill(subject, (x, z) => this.files.heightAt(x, z))
          : otherSide(moment.shot, you.lateral, near);
    const plain = shotWish(moment.shot, { ...subject, mirrored: this.mirrored });
    const stand = this.path.beside(you.metres, you.lateral);
    const others = moment.runners
      .filter((r) => r.id !== you.id && Math.abs(r.metres - you.metres) < 20)
      .map((r) => this.path.beside(r.metres, r.lateral));
    const clear = clearWish(plain, stand, others);
    const step = [
      clear.position[0] - plain.position[0],
      clear.position[2] - plain.position[2],
    ] as const;
    // It steps aside at a walking pace, and at once after a cut.
    const pace =
      moment.passed === 0 || moment.shot !== this.shot ? 1 : 1 - Math.exp(-moment.passed * 2.6);
    this.aside[0] += (step[0] - this.aside[0]) * pace;
    this.aside[1] += (step[1] - this.aside[1]) * pace;
    const wish = offset(plain, [0, 0, 0], this.aside);
    if (moment.shot !== this.shot) {
      if (moment.glide && this.last && !moment.still) {
        const base = this.path.beside(you.metres, 0);
        this.from = offset(this.last, [-base.x, -base.y, -base.z]);
        this.since = moment.seconds;
      } else {
        this.from = null;
        this.picture.cut();
      }
      this.shot = moment.shot;
    }
    let now = wish;
    if (this.from) {
      const t = Math.min((moment.seconds - this.since) / GLIDE_SECONDS, 1);
      const base = this.path.beside(you.metres, 0);
      now = between(offset(this.from, [base.x, base.y, base.z]), wish, t * t * (3 - 2 * t));
      if (t >= 1) this.from = null;
    }
    this.last = now;
    const { camera } = this;
    camera.position.set(...now.position);
    // Carried by someone who runs along: a little sway, never enough to notice.
    if (!moment.still) {
      const t = moment.seconds;
      camera.position.x += (Math.sin(t * 1.9) + Math.sin(t * 3.1 + 1)) * 0.006;
      camera.position.y += (Math.sin(t * 2.7 + 2) + Math.sin(t * 4.3)) * 0.005;
    }
    camera.position.y = Math.max(
      camera.position.y,
      this.files.heightAt(camera.position.x, camera.position.z) +
        (moment.shot === 'sky' ? 2.5 : 0.2),
    );
    camera.lookAt(target.set(...now.target));
    if (Math.abs(now.fieldOfView - this.lens) > 0.01) {
      this.lens = now.fieldOfView;
      camera.fov = now.fieldOfView;
      camera.updateProjectionMatrix();
      this.sun.refit(camera);
    }
  }

  private place(moment: Moment, you: RunnerNow): void {
    const shown = new Set<string>();
    const steps: { x: number; y: number; z: number; weight: number }[] = [];
    const byDistance = moment.runners
      .map((r) => {
        const at = this.path.beside(r.metres, r.lateral);
        return {
          r,
          at,
          away: Math.hypot(at.x - this.camera.position.x, at.z - this.camera.position.z),
        };
      })
      .sort((a, b) => a.away - b.away);
    // A long lens brings people near: what counts is how large they are in the picture.
    const nearer = Math.tan((this.camera.fov * Math.PI) / 360) / Math.tan((41 * Math.PI) / 360);
    const reach = this.tier.close > 1 ? 12.5 / Math.min(1, nearer) : 12.5;
    let rank = 0;
    byDistance.forEach(({ r, at, away }) => {
      const person = this.people.get(r.id) ?? this.join(r);
      if (!person) return;
      shown.add(r.id);
      const { figure } = person;
      const ground = this.files.heightAt(at.x, at.z);
      figure.object.position.set(at.x, ground, at.z);
      figure.object.rotation.y = at.heading;
      figure.object.updateMatrixWorld();
      // Someone outside the picture still throws a shadow into it, but nobody sees their face.
      const seen = this.sees(body.set(spot.set(at.x, ground + 0.9, at.z), 1.1));
      if (seen) rank++;
      const close =
        r.id === you.id
          ? away < reach
          : seen && !r.ghost && rank <= this.tier.close && away < reach;
      figure.show(
        close
          ? 'close'
          : seen && away < Math.max(this.tier.middle, r.id === you.id ? 20 : 0)
            ? 'middle'
            : 'distant',
      );
      figure.pose(
        r.metres / (figure.facts.metresPerSecond * figure.facts.strideSeconds),
        at.gradient,
      );
      figure.object.updateMatrixWorld(true);
      if (away < 30)
        for (const foot of person.feet) {
          foot.getWorldPosition(spot);
          const over = spot.y - this.files.heightAt(spot.x, spot.z);
          steps.push({
            x: spot.x,
            y: spot.y - over,
            z: spot.z,
            weight: Math.max(0, 1 - Math.max(over - 0.07, 0) / 0.22),
          });
        }
    });
    for (const [id, { figure }] of this.people) figure.object.visible = shown.has(id);
    this.ground.setFeet(steps);
  }

  close(): void {
    this.watcher.disconnect();
    for (const { figure } of this.people.values()) figure.dispose();
    this.picture.dispose();
    this.sun.dispose();
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}

const target = new Vector3();
const spot = new Vector3();
const body = new Sphere();
const offset = (
  w: CameraWish,
  [x, y, z]: Point,
  aside: readonly [number, number] = [0, 0],
): CameraWish => ({
  position: [w.position[0] + x + aside[0], w.position[1] + y, w.position[2] + z + aside[1]],
  target: [w.target[0] + x, w.target[1] + y, w.target[2] + z],
  fieldOfView: w.fieldOfView,
});
const between = (a: CameraWish, b: CameraWish, t: number): CameraWish => {
  const mix = (p: Point, q: Point): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t,
  ];
  return {
    position: mix(a.position, b.position),
    target: mix(a.target, b.target),
    fieldOfView: a.fieldOfView + (b.fieldOfView - a.fieldOfView) * t,
  };
};
