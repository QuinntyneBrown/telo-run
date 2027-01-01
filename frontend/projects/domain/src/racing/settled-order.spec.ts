// Acceptance Test
// Traces to: L2-043
// Description: the shown order does not flicker between two close runners
import { SettledOrder } from './settled-order';
import type { Standing } from './standings';

const list = (...runners: [string, number][]): Standing[] =>
  runners.map(([id, metres], index) => ({
    place: index + 1,
    id,
    name: id,
    kind: 'simulated',
    gapSeconds: null,
    gapMetres: metres,
    finishedAt: null,
  }));
const names = (order: readonly Standing[]) => order.map(({ place, id }) => `${place} ${id}`);

describe('SettledOrder', () => {
  it('swaps two runners within 0.5 m at most once in 3 seconds (AC5)', () => {
    const order = new SettledOrder();
    const changes: number[] = [];
    let last = '';
    for (let second = 0; second < 60; second++) {
      const shown = names(
        order.settle(second, second % 2 ? list(['A', 0.2], ['B', 0]) : list(['B', 0.2], ['A', 0])),
      ).join();
      if (last && shown !== last) changes.push(second);
      last = shown;
    }
    expect(changes.length).toBeGreaterThan(5);
    for (const [index, second] of changes.entries())
      if (index) expect(second - (changes[index - 1] ?? 0)).toBeGreaterThanOrEqual(3);
  });

  it('shows a clear pass at once, and numbers the places again', () => {
    const order = new SettledOrder();
    order.settle(1, list(['A', 1], ['B', 0], ['C', -4]));
    expect(names(order.settle(2, list(['B', 2], ['A', 1], ['C', -3])))).toEqual([
      '1 B',
      '2 A',
      '3 C',
    ]);
    expect(names(order.settle(3, list(['C', 9], ['B', 2], ['A', 1])))).toEqual([
      '1 C',
      '2 B',
      '3 A',
    ]);
  });

  it('never holds back the order of a finish', () => {
    const order = new SettledOrder();
    order.settle(1, list(['A', 0.1], ['B', 0]));
    order.settle(2, list(['B', 0.1], ['A', 0]));
    const finished = list(['A', 0], ['B', 0]).map((row, index) => ({
      ...row,
      finishedAt: 3 + index,
    }));
    expect(names(order.settle(3, finished))).toEqual(['1 A', '2 B']);
  });
});
