import type { ElementRef } from '@angular/core';
import { afterNextRender, Component, computed, input, output, viewChild } from '@angular/core';
import { Icon } from '@telo-run/components';

/** Asks before a run ends. The run goes on, or stays paused, until the runner chooses. */
@Component({
  selector: 'tr-end-question',
  imports: [Icon],
  templateUrl: './end-question.html',
  styleUrl: './end-question.scss',
})
export class EndQuestion {
  /** How far the runner has come, with its unit. */
  readonly distance = input.required<string>();
  readonly race = input(false);
  readonly paused = input(false);
  protected readonly outcome = computed(() => {
    const saved = `Your ${this.distance()} will be saved`;
    if (!this.race()) return `${saved}.`;
    return `${saved}, without a place.${this.paused() ? '' : ' The run goes on until you choose.'}`;
  });
  readonly answered = output<'end' | 'pause' | 'back'>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
