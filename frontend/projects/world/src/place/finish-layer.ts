// The finish: a gate across the path, a chequered line under it, and flags and boards that lead up to it.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  faceDirection,
  mix,
  normalLocal,
  positionLocal,
  sin,
  texture,
  uniform,
  uv,
  vec2,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardNodeMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three/webgpu';
import type { CoursePath } from './course-path';
import type { PlaceFiles } from './place-files';

const HALF = 2.15;
const TALL = 3.05;
const CORAL = '#f2545b';
const TEAL = '#1f9fae';
const NIGHT = '#14213d';

export class FinishLayer {
  readonly object = new Group();
  readonly time = uniform(0);
  private built: number | null = null;
  private shown: number | null = null;

  constructor(
    private readonly files: PlaceFiles,
    private readonly path: CoursePath,
  ) {
    this.object.name = 'finish';
    this.object.visible = false;
  }

  /** Where it stands, or null when none is shown. */
  get at(): number | null {
    return this.shown;
  }

  /** Puts the finish at a distance along the path, or takes it away. */
  stand(metres: number | null): void {
    this.shown = metres;
    this.object.visible = metres !== null;
    if (metres === null || metres === this.built) return;
    this.built = metres;
    this.clear();
    const cloth = (drawn: CanvasTexture, flies = 0): MeshStandardNodeMaterial => {
      const m = new MeshStandardNodeMaterial({ roughness: 0.75, side: DoubleSide });
      // Printed on both sides, so that it reads from either.
      const at = vec2(mix(uv().x.oneMinus(), uv().x, faceDirection.step(0)), uv().y);
      m.colorNode = texture(drawn, at).rgb;
      // Sun behind the cloth shines through it.
      m.emissiveNode = texture(drawn, at).rgb.mul(0.16);
      if (flies > 0) {
        const wave = sin(uv().x.mul(3.3).add(uv().y.mul(3.4)).sub(this.time.mul(4)));
        m.positionNode = positionLocal.add(
          wave.mul(uv().x).mul(flies).mul(normalLocal),
        ) as unknown as Node<'vec3'>;
      }
      return m;
    };
    /** Stands a part beside the path, on its own ground. */
    const put = (g: BufferGeometry, along: number, across: number, up: number): BufferGeometry => {
      const spot = this.path.beside(metres + along, across);
      return g
        .rotateY(spot.heading)
        .translate(spot.x, this.files.heightAt(spot.x, spot.z) + up, spot.z);
    };
    const posts: BufferGeometry[] = [];
    const boards: BufferGeometry[] = [];
    const flags: [BufferGeometry[], BufferGeometry[]] = [[], []];
    for (const side of [-1, 1]) {
      posts.push(put(new BoxGeometry(0.16, TALL + 1, 0.16), 0, side * HALF, TALL / 2 - 0.5));
      for (let i = 0; i < 4; i++) {
        const along = -3.5 - i * 5;
        posts.push(put(new CylinderGeometry(0.018, 0.026, 3.4, 8), along, side * 2.9, 1.5));
        const cut = new PlaneGeometry(0.66, 2.1, 10, 4).translate(0.34, 0, 0);
        flags[i % 2]!.push(put(cut, along, side * 2.9, 2.05));
      }
      for (let i = 0; i < 5; i++)
        boards.push(put(new BoxGeometry(0.05, 0.62, 2.3), -1.6 - i * 2.5, side * 2.3, 0.36));
    }
    const banner = put(new BoxGeometry(HALF * 2 + 0.3, 0.72, 0.1), 0, 0, TALL - 0.1);
    const metal = new MeshStandardNodeMaterial({ color: 0x26304a, roughness: 0.5 });
    const parts: [BufferGeometry, MeshStandardNodeMaterial][] = [
      [mergeGeometries(posts), metal],
      [banner, cloth(words('TELO RUN', 'FINISH', 2048, 320))],
      [mergeGeometries(boards), cloth(words('TELO RUN', '', 1024, 256, TEAL))],
      [mergeGeometries(flags[0]), cloth(words('TELO', '', 256, 700, CORAL), 0.07)],
      [mergeGeometries(flags[1]), cloth(words('RUN', '', 256, 700, TEAL), 0.07)],
      [this.ribbon(metres), cloth(chequers())],
    ];
    for (const [geometry, material] of parts) {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = material !== parts.at(-1)![1];
      mesh.receiveShadow = true;
      this.object.add(mesh);
    }
  }

  /** The line lies on the path and follows it. */
  private ribbon(metres: number): BufferGeometry {
    const points: number[] = [];
    const uvs: number[] = [];
    const index: number[] = [];
    const parts = 12;
    for (let i = 0; i <= parts; i++)
      for (const along of [-0.25, 0.25]) {
        const across = (i / parts - 0.5) * 3;
        const spot = this.path.beside(metres + along, across);
        points.push(spot.x, this.files.heightAt(spot.x, spot.z) + 0.022, spot.z);
        uvs.push(i / parts, along > 0 ? 1 : 0);
        const n = i * 2;
        if (i < parts && along > 0) index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
      }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }

  private clear(): void {
    for (const mesh of [...this.object.children] as Mesh[]) {
      mesh.geometry.dispose();
      (mesh.material as MeshStandardNodeMaterial).dispose();
      this.object.remove(mesh);
    }
  }
}

function drawn(
  wide: number,
  tall: number,
  paint: (c: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = tall;
  paint(canvas.getContext('2d')!);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function words(
  first: string,
  second: string,
  wide: number,
  tall: number,
  ground = NIGHT,
): CanvasTexture {
  return drawn(wide, tall, (c) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, wide, tall);
    c.fillStyle = '#ffffff';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    if (tall > wide) {
      c.translate(wide / 2, tall / 2);
      c.rotate(-Math.PI / 2);
      c.font = `800 ${wide * 0.62}px system-ui, sans-serif`;
      c.fillText(first, 0, 0);
      return;
    }
    c.font = `800 ${tall * 0.6}px system-ui, sans-serif`;
    if (!second) {
      c.fillText(first, wide / 2, tall * 0.53);
      return;
    }
    c.fillStyle = CORAL;
    c.fillRect(wide / 2, 0, wide / 2, tall);
    c.fillStyle = '#ffffff';
    c.fillText(first, wide * 0.27, tall * 0.53, wide * 0.36);
    c.fillText(second, wide * 0.73, tall * 0.53, wide * 0.36);
  });
}

function chequers(): CanvasTexture {
  return drawn(384, 64, (c) => {
    for (let x = 0; x < 12; x++)
      for (let y = 0; y < 2; y++) {
        c.fillStyle = (x + y) % 2 ? '#f4f6f8' : '#16181d';
        c.fillRect(x * 32, y * 32, 32, 32);
      }
  });
}
