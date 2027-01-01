import { Component, computed, input } from '@angular/core';
import type { FigureState, RaceFrame } from '@telo-run/domain';

/** The course as one line, with a dot for everyone. The same is there in words for a screen reader. */
@Component({
  selector: 'tr-course-line',
  templateUrl: './course-line.html',
  styleUrl: './course-line.scss',
})
export class CourseLine {
  readonly frame = input.required<RaceFrame>();

  protected readonly figures = computed(() => {
    const { you, others, raceMetres } = this.frame();
    const figure = ({ id, name, metres }: FigureState) => ({
      id,
      text: `${name}, ${where(metres)}`,
      percent: Math.min(Math.max(metres / (raceMetres ?? metres), 0), 1) * 100,
    });
    return { you: figure(you), others: others.map(figure) };
  });
}

function where(metres: number): string {
  const whole = Math.round(metres);
  if (whole === 0) return 'on the line';
  return whole < 0 ? `${-whole} m before the line` : `${whole} m`;
}
