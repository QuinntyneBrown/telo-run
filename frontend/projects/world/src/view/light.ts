// The morning sun, with sharp shadows close to the camera and softer ones out to the trees.
import { CSMShadowNode } from 'three/addons/csm/CSMShadowNode.js';
import type { PerspectiveCamera, Vector3 } from 'three/webgpu';
import { DirectionalLight } from 'three/webgpu';

export const SUN_STRENGTH = 7.4;

export class Sun {
  readonly light = new DirectionalLight(0xffd2a0, SUN_STRENGTH);
  private readonly cascades: CSMShadowNode | null = null;

  constructor(sunward: Vector3, { size, maps, far }: { size: number; maps: number; far: number }) {
    const { light } = this;
    light.position.copy(sunward).multiplyScalar(300);
    light.castShadow = true;
    light.shadow.mapSize.set(size, size);
    light.shadow.bias = -0.00012;
    light.shadow.normalBias = 0.018;
    light.shadow.radius = 1.6;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = 700;
    this.cascades = new CSMShadowNode(light, {
      cascades: maps,
      maxFar: far,
      mode: 'custom',
      lightMargin: 120,
      customSplitsCallback: (cascades: number, near: number, end: number, breaks: number[]) => {
        void near;
        const at = cascades === 1 ? [end] : cascades === 2 ? [13, end] : [9, 34, end];
        breaks.push(...at.map((m) => m / end));
      },
    });
    this.cascades.fade = true;
    light.shadow.shadowNode = this.cascades;
  }

  /** After the lens or the shape of the picture has changed. */
  refit(camera: PerspectiveCamera): void {
    if (this.cascades?.camera === camera) this.cascades.updateFrustums();
  }

  dispose(): void {
    this.cascades?.dispose();
    this.light.dispose();
  }
}
