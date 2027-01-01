import type { BufferGeometry } from 'three/webgpu';
import { BufferAttribute } from 'three/webgpu';

/**
 * Lays the shapes of moving cloth out one after another as plain numbers. The files hold them as padded whole numbers, which
 * three.js 0.188 hands to WebGPU with the padding counted in, and a shirt then looks torn.
 */
export function unpackShapes(geometry: BufferGeometry): void {
  for (const [name, shapes] of Object.entries(geometry.morphAttributes)) {
    geometry.morphAttributes[name as 'position' | 'normal'] = shapes.map((shape) => {
      const plain = new Float32Array(shape.count * shape.itemSize);
      for (let i = 0; i < shape.count; i++)
        for (let c = 0; c < shape.itemSize; c++)
          plain[i * shape.itemSize + c] = shape.getComponent(i, c);
      return new BufferAttribute(plain, shape.itemSize);
    });
  }
}
