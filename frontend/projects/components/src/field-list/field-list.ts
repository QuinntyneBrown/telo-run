import { Component, computed, input } from '@angular/core';
import type { RaceFrame, Standing } from '@telo-run/domain';
import { kitColour } from '../kits';

/** Everyone in the race in order, with their dot and how far they are from you. */
@Component({
  selector: 'tr-field-list',
  templateUrl: './field-list.html',
  styleUrl: './field-list.scss',
})
export class FieldList {
  readonly standings = input.required<readonly Standing[]>();
  readonly frame = input.required<RaceFrame>();

  protected readonly rows = computed(() => {
    const { others } = this.frame();
    return this.standings().map((standing) => {
      const figure = others.find(({ id }) => id === standing.id);
      const you = standing.kind === 'you';
      return { ...standing, you, gap: gapText(standing), colour: figure && kitColour(figure.look) };
    });
  });
}

function gapText({ kind, gapSeconds, gapMetres, place }: Standing): string {
  if (kind === 'you') return 'here';
  if (gapSeconds === null) return '—';
  const side = gapMetres > 0 || (gapMetres === 0 && place === 1) ? 'ahead' : 'behind';
  return `${time(gapSeconds)} ${side}, ${Math.round(Math.abs(gapMetres))} m`;
}

/** A tenth matters only between runners who are close. */
function time(seconds: number): string {
  if (seconds < 15) return `${seconds.toFixed(1)} s`;
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole} s`;
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
