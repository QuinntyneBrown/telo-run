import type { Standing } from './standings';

/** The next runner ahead, or the one behind when you lead. */
export function nextRival(standings: readonly Standing[]): Standing | null {
  const you = standings.findIndex(({ kind }) => kind === 'you');
  return (you > 0 ? standings[you - 1] : standings[1]) ?? null;
}
