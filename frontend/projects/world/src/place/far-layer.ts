// The mountains: real shapes, with the colour and morning light that tools/scenery/build_place.py worked out for this view.
import {
  mix,
  mx_noise_float,
  positionWorld,
  smoothstep,
  sqrt,
  texture,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
} from 'three/webgpu';
import type { PlaceFiles } from './place-files';

export class FarLayer {
  readonly object = new Group();
  readonly sun = uniform(new Color(1, 0.86, 0.68));
  readonly sky = uniform(new Color(0.55, 0.68, 0.9));

  constructor(files: PlaceFiles) {
    this.object.name = 'mountains';
    const m = new MeshBasicNodeMaterial();
    m.name = 'mountains';
    // The pictures were taken from the middle of the stretch: a place on a mountain finds its colour by its direction from there.
    const eye = files.facts.centre;
    const from = positionWorld.sub(vec3(0, eye[2] - files.origin.up, 0));
    const level = sqrt(from.x.mul(from.x).add(from.z.mul(from.z)));
    const turn = from.x.atan(from.z.negate()).div(Math.PI * 2);
    const rise = from.y
      .div(level)
      .atan()
      .mul(180 / Math.PI);
    const { low, high } = files.facts.horizon;
    const at = vec2(
      turn,
      rise
        .sub(low)
        .div(high - low)
        .clamp(0.002, 0.998),
    );
    // Seen from elsewhere on the path, the nearest slopes would stretch that picture into stripes. They take it softly.
    const close = smoothstep(5200, 1800, level);
    const soft = <T>(sharp: T, blurred: T): T =>
      mix(sharp as never, blurred as never, close as never) as unknown as T;
    const patches = mx_noise_float(positionWorld.mul(0.011))
      .mul(0.16)
      .add(mx_noise_float(positionWorld.mul(0.05)).mul(0.2))
      .add(mx_noise_float(positionWorld.mul(0.16)).mul(0.24))
      .add(mx_noise_float(positionWorld.mul(0.42)).mul(0.2))
      .mul(close)
      .add(1);
    const taken = soft(texture(files.horizon, at).rgb, texture(files.horizon, at, 4).rgb).mul(
      patches,
    );
    // Softly taken, a wood is a dark stain. Single crowns with light ground between them make it a wood again.
    const dark = smoothstep(0.36, 0.2, taken.dot(vec3(0.3, 0.6, 0.1))).mul(close);
    const crowns = smoothstep(
      -0.42,
      0.12,
      mx_noise_float(positionWorld.mul(vec3(0.21, 0.07, 0.21))),
    );
    const wood = mix(vec3(0.33, 0.37, 0.22), vec3(0.2, 0.29, 0.16), crowns).mul(patches);
    const root = mix(taken, wood, dark.mul(0.85));
    const light = soft(texture(files.horizonLight, at), texture(files.horizonLight, at, 3));
    const sun = light.r.mul(light.r);
    m.colorNode = root
      .mul(root)
      .mul(this.sun.mul(sun).add(this.sky.mul(light.g))) as unknown as Node<'vec3'>;
    const points = new BufferAttribute(files.far.points, 3);
    let start = 0;
    for (const count of files.far.sectors) {
      if (count > 0) {
        const g = new BufferGeometry();
        g.setAttribute('position', points);
        g.setIndex(
          new BufferAttribute(files.far.index.subarray(start * 3, (start + count) * 3), 1),
        );
        const mesh = new Mesh(g, m);
        boundIndexed(g);
        this.object.add(mesh);
      }
      start += count;
    }
  }
}

/** The sphere round the points this part uses, not round all of them. */
function boundIndexed(g: BufferGeometry): void {
  const index = g.getIndex()!;
  const points = g.getAttribute('position');
  const own = new Float32Array(index.count * 3);
  for (let i = 0; i < index.count; i++)
    for (let c = 0; c < 3; c++) own[i * 3 + c] = points.getComponent(index.getX(i), c);
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(own, 3));
  shape.computeBoundingSphere();
  g.boundingSphere = shape.boundingSphere;
}
