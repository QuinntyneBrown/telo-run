import {
  BufferAttribute,
  BufferGeometry,
  InterleavedBuffer,
  InterleavedBufferAttribute,
} from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { unpackShapes } from './morph-shapes';

describe('unpackShapes', () => {
  it('lays padded whole numbers out as plain metres, in the same order', () => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
    const padded = new InterleavedBuffer(new Int16Array([32767, 0, -32767, 9, 0, 32767, 0, 9]), 4);
    geometry.morphAttributes.position = [new InterleavedBufferAttribute(padded, 3, 0, true)];

    unpackShapes(geometry);

    const shape = geometry.morphAttributes.position[0]!;
    expect(shape).toBeInstanceOf(BufferAttribute);
    expect([...shape.array]).toEqual([1, 0, -1, 0, 1, 0]);
  });

  it('leaves a part without shapes as it is', () => {
    const geometry = new BufferGeometry();
    unpackShapes(geometry);
    expect(geometry.morphAttributes).toEqual({});
  });
});
