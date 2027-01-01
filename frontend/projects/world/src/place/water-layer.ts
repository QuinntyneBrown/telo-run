// The Mosjesee: glacier water, milky turquoise, that mirrors the sky and the mountains around it.
import {
  cameraPosition,
  dot,
  float,
  mix,
  mx_noise_float,
  normalize,
  positionWorld,
  reflect,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import { Group, Mesh, MeshBasicNodeMaterial, Shape, ShapeGeometry, Vector2 } from 'three/webgpu';
import type { Air } from './air';
import type { GroundShape } from './ground-shape';
import type { PlaceFiles } from './place-files';

type Vec3 = Node<'vec3'>;

export class WaterLayer {
  readonly object = new Group();
  readonly time = uniform(0);

  constructor(files: PlaceFiles, shape: GroundShape, air: Air, sun: { strength: number }) {
    this.object.name = 'water';
    const here = positionWorld.xz as unknown as Node<'vec2'>;
    const wave = (scale: number, speed: number, lift: number): Node<'vec2'> => {
      const p = here.mul(scale).add(vec2(this.time.mul(speed), this.time.mul(-speed * 0.6)));
      const a = mx_noise_float(p);
      return vec2(
        mx_noise_float(p.add(vec2(0.35, 0))).sub(a),
        mx_noise_float(p.add(vec2(0, 0.35))).sub(a),
      ).mul(lift) as unknown as Node<'vec2'>;
    };
    const slope = wave(0.55, 0.35, 0.1)
      .add(wave(1.9, 0.7, 0.07))
      .add(wave(6.5, 1.3, 0.04));
    const normal = normalize(vec3(slope.x, 1, slope.y));
    const look = positionWorld.sub(cameraPosition).normalize();
    const mirror = reflect(look, normal).toVar() as unknown as Vec3;
    const up = vec3(mirror.x, mirror.y.abs().max(0.01), mirror.z) as unknown as Vec3;
    const { low, high } = files.facts.horizon;
    const level = vec2(up.x, up.z).length();
    const rise = up.y
      .div(level)
      .atan()
      .mul(180 / Math.PI);
    const at = vec2(
      up.x.atan(up.z.negate()).div(Math.PI * 2),
      rise
        .sub(low)
        .div(high - low)
        .clamp(0.002, 0.998),
    );
    const root = texture(files.horizon, at).level(float(2)).rgb;
    const light = texture(files.horizonLight, at).level(float(2));
    const land = root.mul(root).mul(
      vec3(1, 0.86, 0.68)
        .mul(light.r.mul(light.r))
        .mul(sun.strength / Math.PI)
        .add(vec3(0.55, 0.68, 0.9).mul(light.g).mul(0.5)),
    );
    const sky = air.sky(up);
    const seen = mix(
      sky,
      land,
      smoothstep(0.4, 0.6, light.b).mul(smoothstep(high, high - 0.5, rise)),
    );
    const edge = float(1).sub(dot(look.negate(), normal).clamp(0, 1));
    const mirrorShare = edge.pow(5).mul(0.95).add(0.035).clamp(0, 1);
    const bed = shape.height(here);
    for (const lake of files.facts.lakes) {
      const surface = lake.level - files.origin.up;
      const deep = float(surface).sub(bed).max(0);
      const milk = mix(vec3(0.2, 0.42, 0.4), vec3(0.05, 0.3, 0.36), smoothstep(0, 0.45, deep)).mul(
        sun.strength * 0.2,
      );
      const foam = smoothstep(
        0.1,
        0,
        deep.sub(mx_noise_float(here.mul(1.7).add(vec2(this.time.mul(0.2)))).mul(0.05)),
      );
      const m = new MeshBasicNodeMaterial();
      m.name = 'water';
      const spark = dot(mirror, uniform(air.sunward)).max(0).pow(900).mul(30);
      m.colorNode = mix(mix(milk, seen, mirrorShare), vec3(0.72, 0.76, 0.72), foam.mul(0.35)).add(
        vec3(1, 0.85, 0.65).mul(spark),
      ) as unknown as Vec3;
      m.opacityNode = smoothstep(0, 0.1, deep);
      m.transparent = true;
      // A little wider than the lake: the ground decides where the shore is.
      const middle = lake.outline.reduce(
        ([a, b], [x, y]) => [a + x / lake.outline.length, b + y / lake.outline.length] as const,
        [0, 0] as readonly [number, number],
      );
      const outline = new Shape(
        lake.outline.map(([x, y]) => {
          const out = 1 + 7 / Math.hypot(x - middle[0], y - middle[1]);
          return new Vector2(
            middle[0] + (x - middle[0]) * out - files.origin.east,
            middle[1] + (y - middle[1]) * out - files.origin.north,
          );
        }),
      );
      const g = new ShapeGeometry(outline);
      g.rotateX(-Math.PI / 2);
      const mesh = new Mesh(g, m);
      mesh.position.y = surface;
      mesh.renderOrder = 2;
      this.object.add(mesh);
    }
  }
}
