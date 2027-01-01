// Light that goes into a surface and comes out again beside where it went in: skin, cloth held against the sun, hair. It is
// added to three.js's own physical light for each lamp, after that lamp's shadow, so a shaded arm never glows.
import type { Node, NodeBuilder } from 'three/webgpu';
import { MeshPhysicalNodeMaterial, PhysicalLightingModel } from 'three/webgpu';

export interface LampInput {
  /** Towards the lamp, in view space. */
  readonly lightDirection: Node<'vec3'>;
  /** The lamp's colour, with its shadow already taken from it. */
  readonly lightColor: Node<'vec3'>;
}
export type SoftLight = (lamp: LampInput) => Node<'vec3'>;

class SoftLightModel extends PhysicalLightingModel {
  constructor(
    private readonly soft: SoftLight,
    sheen: boolean,
    clearcoat: boolean,
  ) {
    super(clearcoat, sheen);
  }

  override direct(
    input: Parameters<PhysicalLightingModel['direct']>[0],
    builder: NodeBuilder,
  ): void {
    const lamp = input as unknown as LampInput & {
      reflectedLight: { directDiffuse: { addAssign(v: Node<'vec3'>): void } };
    };
    lamp.reflectedLight.directDiffuse.addAssign(this.soft(lamp));
    super.direct(input, builder);
  }
}

/** A physical material with an extra, soft answer to every lamp. */
export class SoftPhysicalMaterial extends MeshPhysicalNodeMaterial {
  softLight: SoftLight | null = null;

  override setupLightingModel(): PhysicalLightingModel {
    return this.softLight
      ? new SoftLightModel(this.softLight, this.useSheen, this.useClearcoat)
      : super.setupLightingModel();
  }
}
