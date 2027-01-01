// Every runner on a plain ground, for close looks while the figures are made: /figures.html?names=you,mateo&view=side&stride=0.3
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  HemisphereLight,
  Mesh,
  MeshStandardNodeMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGPURenderer,
} from 'three/webgpu';
import { loadRunner } from '../src/figure/runner-files';
import { RunnerFigure } from '../src/figure/runner-figure';

const ask = new URLSearchParams(location.search);
const names = (ask.get('names') ?? 'you').split(',');
const view = ask.get('view') ?? 'side';
const renderer = new WebGPURenderer({ antialias: true, alpha: false });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.toneMapping = ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const scene = new Scene();
scene.background = new Color(0x9fb3c8);
// A measured sky needs its file (WORLD_SKIES). Without one, a plain sky over pale ground does.
if (ask.has('sky')) {
  const sky = await new HDRLoader().loadAsync(`/sky/${ask.get('sky')}.hdr`);
  sky.mapping = EquirectangularReflectionMapping;
  scene.environment = sky;
} else scene.add(new HemisphereLight(0xc4d6f0, 0x8f7f68, 2.2));
scene.environmentIntensity = Number(ask.get('env') ?? 0.7);
const sun = new DirectionalLight(0xffe2c0, Number(ask.get('sun') ?? 4.2));
const from = {
  behind: new Vector3(2.2, 1.9, 3.4),
  front: new Vector3(-2.4, 1.6, -3.2),
  side: new Vector3(3.5, 1.5, -2),
}[ask.get('light') ?? 'behind']!;
sun.position.copy(from.multiplyScalar(4));
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: 1, far: 40 });
sun.shadow.normalBias = 0.012;
scene.add(sun);
const ground = new Mesh(
  new PlaneGeometry(40, 40),
  new MeshStandardNodeMaterial({ color: 0xb9b6ae, roughness: 0.95 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const figures: RunnerFigure[] = [];
const loaded = await Promise.all(names.map((n) => loadRunner(`/assets/runners/${n}.glb`)));
loaded.forEach((file, i) => {
  const f = new RunnerFigure(file);
  f.object.position.x = (i - (names.length - 1) / 2) * Number(ask.get('gap') ?? 1.1);
  f.show((ask.get('detail') as 'close' | null) ?? 'close');
  scene.add(f.object);
  figures.push(f);
});
const camera = new PerspectiveCamera(
  Number(ask.get('fov') ?? 28),
  innerWidth / innerHeight,
  0.05,
  200,
);
const d = Number(ask.get('distance') ?? 4.2);
const h = Number(ask.get('height') ?? 0.95);
const turn =
  {
    behind: 0,
    front: Math.PI,
    side: Math.PI / 2,
    left: -Math.PI / 2,
    quarter: 0.6,
    frontquarter: Math.PI - 0.6,
  }[view] ?? 0;
camera.position.set(Math.sin(turn) * d, Number(ask.get('eye') ?? h + 0.15), Math.cos(turn) * d);
camera.lookAt(0, h, 0);
await renderer.init();
let seen = Number(ask.get('stride') ?? 0.1);
const spread = Number(ask.get('spread') ?? 0);
function draw(): void {
  figures.forEach((f, i) => f.pose(seen + i * spread, Number(ask.get('gradient') ?? 0)));
  renderer.render(scene, camera);
}
Object.assign(window, {
  figurePage: {
    draw,
    set: (s: number) => ((seen = s), draw()),
    face: (shape: 'blink' | 'breathe' | 'effort', amount: number) => {
      for (const f of figures) f.held = { ...f.held, [shape]: amount };
      draw();
    },
    ready: true,
    info: () => renderer.info.render,
  },
});
draw();
draw();
document.title = 'ready';
