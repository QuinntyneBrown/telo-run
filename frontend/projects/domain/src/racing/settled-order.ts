import type { Standing } from './standings';

const CLOSE_M = 0.5;
const HOLD_SECONDS = 3;

/** Keeps the order that is shown, so that two runners side by side do not swap places again and again. */
export class SettledOrder {
  private shown: readonly string[] = [];
  private readonly swappedAt = new Map<string, number>();

  settle(seconds: number, order: readonly Standing[]): readonly Standing[] {
    const settled = [...order];
    // Put back each swap of two close neighbours that comes too soon after their last one.
    for (let index = 0; index + 1 < settled.length; index++) {
      const [ahead, behind] = [settled[index], settled[index + 1]];
      if (!ahead || !behind || !this.isSwap(ahead, behind)) continue;
      const pair = [ahead.id, behind.id].sort().join(' ');
      const close =
        ahead.finishedAt === null && Math.abs(ahead.gapMetres - behind.gapMetres) <= CLOSE_M;
      if (close && seconds - (this.swappedAt.get(pair) ?? -HOLD_SECONDS) < HOLD_SECONDS) {
        settled[index] = behind;
        settled[index + 1] = ahead;
      } else this.swappedAt.set(pair, seconds);
    }
    this.shown = settled.map(({ id }) => id);
    return settled.map((row, index) => ({ ...row, place: index + 1 }));
  }

  private isSwap(ahead: Standing, behind: Standing): boolean {
    return this.shown.indexOf(ahead.id) > this.shown.indexOf(behind.id);
  }
}
