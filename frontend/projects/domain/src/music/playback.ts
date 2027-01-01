import type { PlaylistEntry } from './playlist';

export type PlayerFailure = 'unavailable' | 'cannotPlay' | 'unreachable' | 'needsPress';
export type Repeat = 'off' | 'all' | 'one';

/** What a YouTube player error code means to the runner (L2-072). */
export function playerFailure(code: number): 'unavailable' | 'cannotPlay' {
  return [100, 101, 150].includes(code) ? 'unavailable' : 'cannotPlay';
}

/** The entry that follows the current one, leaving out entries marked unavailable. */
export function nextEntry(
  entries: readonly PlaylistEntry[],
  currentId: string,
  repeat: Repeat,
): PlaylistEntry | undefined {
  const at = entries.findIndex((entry) => entry.id === currentId);
  const current = entries[at];
  if (repeat === 'one' && current && !current.unavailable) return current;
  const after = entries.slice(at + 1);
  const wrapped = repeat === 'off' ? after : [...after, ...entries.slice(0, at + 1)];
  return wrapped.find((entry) => !entry.unavailable);
}

/** Counts entries that failed since the last one that played, so a failing list stops after one round. */
export class FailureRound {
  private readonly ids = new Set<string>();

  /** True when every entry has now failed. */
  failed(id: string, entries: number): boolean {
    this.ids.add(id);
    return this.ids.size >= entries;
  }

  played(): void {
    this.ids.clear();
  }
}
