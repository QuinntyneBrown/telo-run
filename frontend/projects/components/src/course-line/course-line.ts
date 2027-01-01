import { Component, computed, input } from '@angular/core';
import type { FigureState, RaceFrame } from '@telo-run/domain';
import { block, heightAt, land, line } from './land';

const kits = ['', 'violet', 'teal', 'deep-teal', 'amber', 'silver', 'plum', 'copper'];

// The dots stay clear of the edge, the flag and each other at any size. These are the design's own sums.
const edge = 'var(--inset, max(17px, 2vh))';
const flag = 'calc(var(--flag, max(36px, 4.6vh)) + max(24px, 1.6vh + 12px))';
const apart = 'max(31px, 4vh)';

/** The course from the side, with a dot for everyone. The same is there in words for a screen reader. */
@Component({
  selector: 'tr-course-line',
  templateUrl: './course-line.html',
  styleUrl: './course-line.scss',
})
export class CourseLine {
  readonly frame = input.required<RaceFrame>();

  protected readonly block = block;
  protected readonly land = land;
  protected readonly line = line;

  protected readonly figures = computed(() => {
    const { you, others, raceMetres, state } = this.frame();
    const all = [you, ...others];
    const words = all.map(({ id, name, metres }) => ({ id, text: `${name}, ${where(metres)}` }));
    // A free run has no end, so its dot stands still and its line has no flag.
    const percent = ({ metres }: FigureState) =>
      raceMetres === null ? 50 : Math.min(Math.max((metres / raceMetres) * 100, 0), 100);
    const counting = state === 'countdown';
    const over = state === 'finished' || state === 'ended';
    const yours = percent(you);
    const room =
      raceMetres === null || over
        ? edge
        : counting || !others.length
          ? flag
          : `calc(${flag} + ${apart})`;
    const left = `clamp(${edge}, ${yours}%, calc(100% - ${room}))`;
    return {
      words,
      you: { left, top: heightAt(yours) },
      done: counting
        ? null
        : over && yours === 100
          ? 'none'
          : `inset(-24px calc(100% - ${left}) -24px 0)`,
      flag: raceMetres !== null,
      // The nearest are drawn last, so that they lie on top.
      others:
        counting || over
          ? []
          : [...others]
              .sort((a, b) => Math.abs(b.metres - you.metres) - Math.abs(a.metres - you.metres))
              .map((other) => {
                const gap = `max(${Math.abs(percent(other) - yours)}%, 30px, 3.9vh)`;
                const side = other.metres > you.metres ? '+' : '-';
                return {
                  id: other.id,
                  left: `clamp(${edge}, calc(${left} ${side} ${gap}), calc(100% - ${flag}))`,
                  top: heightAt(percent(other)),
                  colour: `var(--color-kit-${kits[other.look.kit] || 'steel'})`,
                };
              }),
    };
  });
}

function where(metres: number): string {
  const whole = Math.round(metres);
  if (whole === 0) return 'on the line';
  return whole < 0 ? `${-whole} m before the line` : `${whole} m`;
}
