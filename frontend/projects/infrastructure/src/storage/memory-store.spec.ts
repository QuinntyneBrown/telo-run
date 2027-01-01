// Acceptance Test
// Traces to: L2-082
// Description: a store for the session only, with all-or-nothing writes
import { MemoryStore } from './memory-store';

describe('MemoryStore', () => {
  it('reads, lists in key order, and removes', async () => {
    const store = new MemoryStore();
    expect(
      await store.transact(['weights'], (writer) => {
        writer.put('weights', 'b', { kg: 2 });
        writer.put('weights', 'a', { kg: 1 });
      }),
    ).toEqual({ kind: 'saved' });
    expect(await store.list('weights')).toEqual([{ kg: 1 }, { kg: 2 }]);
    expect(await store.read('weights', 'b')).toEqual({ kg: 2 });
    await store.transact(['weights'], (writer) => writer.remove('weights', 'a'));
    expect(await store.list('weights')).toEqual([{ kg: 2 }]);
    await store.transact(['weights'], (writer) => writer.clear('weights'));
    expect(await store.list('weights')).toEqual([]);
  });

  it('keeps nothing when the work fails or names an area it did not ask for', async () => {
    const store = new MemoryStore();
    const failed = await store.transact(['weights'], (writer) => {
      writer.put('weights', 'a', 1);
      writer.put('runs', 'x', 2);
    });
    expect(failed.kind).toBe('failed');
    expect(await store.list('weights')).toEqual([]);
    expect(await store.list('runs')).toEqual([]);
  });

  it('keeps a copy, so a later change of the object changes nothing', async () => {
    const store = new MemoryStore();
    const value = { kg: 70 };
    await store.transact(['profile'], (writer) => writer.put('profile', 'me', value));
    value.kg = 1;
    expect(await store.read('profile', 'me')).toEqual({ kg: 70 });
  });
});
