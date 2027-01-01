// From the scene to the screen: what rushes past blurs while the runners stay sharp, bright light spreads, and a last grade.
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import {
  convertToTexture,
  float,
  Fn,
  interleavedGradientNoise,
  Loop,
  mix,
  mrt,
  output,
  pass,
  renderOutput,
  screenCoordinate,
  screenUV,
  smoothstep,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import type { Node, PerspectiveCamera, Scene } from 'three/webgpu';
import { HalfFloatType, Matrix4, RenderPipeline, type WebGPURenderer } from 'three/webgpu';

export interface PictureChoices {
  /** Blur of the moving world, or none. */
  readonly blur: boolean;
  readonly bloom: boolean;
  readonly samples: number;
}

export class Picture {
  private readonly pipeline: RenderPipeline;
  private readonly before = uniform(new Matrix4());
  private readonly back = uniform(new Matrix4());
  private readonly open = uniform(0);
  private readonly last = new Matrix4();
  private fresh = true;
  private readonly beat: { update(): void };

  constructor(
    renderer: WebGPURenderer,
    scene: Scene,
    private readonly camera: PerspectiveCamera,
    choices: PictureChoices,
  ) {
    const seen = pass(scene, camera, { samples: choices.samples, type: HalfFloatType });
    // Figures are marked in the second picture, so that they neither blur nor smear.
    if (choices.blur) seen.setMRT(mrt({ output, mark: float(0) as unknown as Node }));
    const colour = seen.getTextureNode('output');
    let made: Node<'vec4'> = colour.max(vec4(0)).min(vec4(6)) as unknown as Node<'vec4'>;
    if (choices.blur) {
      const mark = seen.getTextureNode('mark');
      const depth = seen.getTextureNode('depth');
      made = convertToTexture(
        Fn(() => {
          const at = screenUV;
          const clip = vec4(
            at.x.mul(2).sub(1),
            at.y.oneMinus().mul(2).sub(1),
            depth.sample(at).r,
            1,
          );
          const world = this.back.mul(clip);
          const old = this.before.mul(world.div(world.w));
          const was = vec2(old.x.div(old.w).mul(0.5).add(0.5), old.y.div(old.w).mul(-0.5).add(0.5));
          const own = mark.sample(at).r;
          const step = at.sub(was).mul(this.open).mul(own.oneMinus()).toVar();
          const long = step.length();
          step.mulAssign(long.min(0.11).div(long.max(1e-5)));
          const start = interleavedGradientNoise(screenCoordinate.xy).sub(0.5);
          const sum = vec4(colour.sample(at).rgb.max(vec3(0)).min(vec3(8)), 1).toVar();
          const taps = 13;
          Loop(taps, ({ i }) => {
            const t = float(i).add(start).add(0.5).div(taps).sub(0.5);
            const there = at.add(step.mul(t));
            const own2 = mark.sample(there).r;
            const share = own2.oneMinus();
            sum.addAssign(
              vec4(colour.sample(there).rgb.max(vec3(0)).min(vec3(8)).mul(share), share),
            );
          });
          return vec4(
            mix(sum.rgb.div(sum.w), colour.sample(at).rgb.max(vec3(0)).min(vec3(8)), own),
            1,
          );
        })(),
      ) as unknown as Node<'vec4'>;
    }
    if (choices.bloom)
      made = (made as unknown as Node<'vec4'>).add(
        bloom(made as never, 0.16, 0.7, 1.05),
      ) as unknown as Node<'vec4'>;
    const graded = Fn(() => {
      const c = (renderOutput(made) as unknown as Node<'vec4'>).rgb.toVar();
      const grey = c.dot(vec3(0.2126, 0.7152, 0.0722));
      // Shade leans blue, sun leans gold, as the morning does.
      const shade = smoothstep(0.45, 0, grey);
      const sun = smoothstep(0.45, 1, grey);
      c.assign(mix(vec3(grey), c, 1.28).max(0));
      c.assign(mix(c, c.mul(c).mul(vec3(3).sub(c.mul(2))), 0.45));
      c.mulAssign(mix(vec3(1), vec3(0.955, 0.985, 1.06), shade));
      c.mulAssign(mix(vec3(1), vec3(1.025, 1.0, 0.965), sun));
      const off = screenUV.sub(0.5);
      c.mulAssign(off.dot(off).mul(0.32).oneMinus());
      const noise = interleavedGradientNoise(screenCoordinate.xy).sub(0.5).div(255);
      return vec4(c.add(noise), 1);
    })();
    this.beat = (
      renderer as unknown as { _nodes: { nodeFrame: { update(): void } } }
    )._nodes.nodeFrame;
    this.pipeline = new RenderPipeline(renderer, graded as unknown as Node);
    this.pipeline.outputColorTransform = false;
  }

  /** The next picture stands alone: nothing of the one before blurs into it. */
  cut(): void {
    this.fresh = true;
  }

  /** `seconds` since the last picture. The shutter stays open as long at any frame rate. */
  draw(seconds: number, shutter = 1 / 42): void {
    this.camera.updateMatrixWorld();
    const now = new Matrix4().multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse,
    );
    this.before.value.copy(this.fresh ? now : this.last);
    this.back.value.copy(now).invert();
    this.open.value = this.fresh || seconds <= 0 ? 0 : Math.min(shutter / seconds, 6);
    this.fresh = false;
    this.last.copy(now);
    // Three.js draws a scene for a pass once in each of its own frames, and only its animation loop counts those.
    this.beat.update();
    this.pipeline.render();
  }

  dispose(): void {
    this.pipeline.dispose();
  }
}
