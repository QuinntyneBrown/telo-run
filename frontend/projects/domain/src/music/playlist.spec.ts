// Acceptance Test
// Traces to: L2-069
// Description: the playlist rules add, rename, move, remove and restore
import {
  addEntry,
  firstEntries,
  maxEntries,
  moveEntry,
  removeEntry,
  renameEntry,
  restoreEntry,
} from './playlist';

const id = (n: number) => `e${n}`;
const video = (n: number) => `video${String(n).padStart(6, '0')}`;

describe('playlist', () => {
  it('starts with the two first entries in order', () => {
    expect(firstEntries().map((entry) => [entry.videoId, entry.name])).toEqual([
      ['xfgZRgPkoME', 'Default video'],
      ['uxzgYztkaB4', 'Video 2'],
    ]);
  });

  it('adds at the end and numbers an unnamed entry', () => {
    const added = addEntry(firstEntries(), video(3), '  ', 'n1');
    expect(added.kind).toBe('added');
    if (added.kind !== 'added') return;
    expect(added.entries.at(-1)).toEqual(added.entry);
    expect(added.entry.name).toBe('Video 3');
    const named = addEntry(added.entries, video(4), 'Climb', 'n2');
    expect(named.kind === 'added' && named.entry.name).toBe('Climb');
  });

  it('says when a video is already there or the list is full', () => {
    const again = addEntry(firstEntries(), 'uxzgYztkaB4', '', 'n1');
    expect(again.kind === 'alreadyThere' && again.entry.name).toBe('Video 2');
    let list = firstEntries();
    for (let n = list.length; n < maxEntries; n++) {
      const added = addEntry(list, video(n), '', id(n));
      if (added.kind === 'added') list = added.entries;
    }
    expect(list).toHaveLength(200);
    expect(addEntry(list, video(999), '', 'x')).toEqual({ kind: 'full' });
  });

  it('renames only with 1 to 80 characters', () => {
    const list = firstEntries();
    const first = list[0]!.id;
    expect(renameEntry(list, first, ' Hills ')?.[0]?.name).toBe('Hills');
    expect(renameEntry(list, first, '   ')).toBeUndefined();
    expect(renameEntry(list, first, 'x'.repeat(81))).toBeUndefined();
    expect(renameEntry(list, first, 'x'.repeat(80))).toBeDefined();
  });

  it('moves within the ends of the list', () => {
    const list = firstEntries();
    const [a, b] = list.map((entry) => entry.id) as [string, string];
    expect(moveEntry(list, a, 1).map((entry) => entry.id)).toEqual([b, a]);
    expect(moveEntry(list, a, -1)).toEqual(list);
    expect(moveEntry(list, b, 9).map((entry) => entry.id)).toEqual([a, b]);
  });

  it('removes and puts back in the same place', () => {
    const list = firstEntries();
    const removed = removeEntry(list, list[0]!.id)!;
    expect(removed.entries).toHaveLength(1);
    expect(restoreEntry(removed.entries, removed)).toEqual(list);
    expect(removeEntry(list, 'none')).toBeUndefined();
  });
});
