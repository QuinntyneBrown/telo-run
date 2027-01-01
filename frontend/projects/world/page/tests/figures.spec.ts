import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { PEOPLE } from '../../src/race/cast';
import { FiguresPage } from './figures.page';

interface File {
  nodes: { name?: string; mesh?: number }[];
  meshes: { name: string; extras?: { targetNames?: string[] } }[];
  accessors: { count: number }[];
  animations: {
    channels: { sampler: number; target: { node: number; path: string } }[];
    samplers: { input: number }[];
  }[];
}
const read = (name: string): File => {
  const bytes = readFileSync(join(__dirname, `../../assets/runners/${name}.glb`));
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()) as File;
};
const FINGERS = ['Left', 'Right'].flatMap((side) =>
  ['Index', 'Middle', 'Ring', 'Little'].flatMap((f) => [`${side}${f}A`, `${side}${f}B`]),
);

test.describe('the runners on their own (L2-060 AC12)', () => {
  for (const name of PEOPLE)
    test(`${name} has a face and hands that move`, () => {
      const file = read(name);
      for (const part of ['skin', 'brows', 'lashes', 'teeth'])
        expect(file.meshes.find((m) => m.name === part)?.extras?.targetNames, part).toEqual([
          'blink',
          'breathe',
          'effort',
        ]);
      const bones = file.nodes.map((n) => n.name);
      expect(bones).toContain('LeftEye');
      expect(bones).toContain('RightEye');
      const { channels, samplers } = file.animations[0]!;
      for (const finger of FINGERS) {
        const channel = channels.find(
          (c) => c.target.path === 'rotation' && bones[c.target.node] === finger,
        );
        expect(channel, finger).toBeDefined();
        // A bone that never moves is packed into one or two moments.
        expect(file.accessors[samplers[channel!.sampler]!.input]!.count, finger).toBeGreaterThan(6);
      }
    });

  test('shuts the eyes, and opens them again as they were', async ({ page }) => {
    const figures = new FiguresPage(page);
    await figures.open('names=mateo&view=front&height=1.62&distance=1.1&stride=0.1');
    await figures.face('blink', 0);
    const open = await figures.capture();
    await figures.face('blink', 1);
    const shut = await figures.capture();
    expect(shut.equals(open)).toBe(false);
    await figures.face('blink', 0);
    expect((await figures.capture()).equals(open)).toBe(true);
  });
});
