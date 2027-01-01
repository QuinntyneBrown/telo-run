import type { ElementRef } from '@angular/core';
import { afterNextRender, Component, computed, input, output, viewChild } from '@angular/core';
import { Icon } from '@telo-run/components';
import { clockText } from '@telo-run/domain';

/**
 * Asks before a run ends. The run goes on, or stays paused, until the runner chooses. After a very short run it asks
 * instead whether that run counts, and keeps it unless told not to (L2-034).
 */
@Component({
  selector: 'tr-end-question',
  imports: [Icon],
  templateUrl: './end-question.html',
  styleUrl: './end-question.scss',
})
export class EndQuestion {
  /** How far the runner has come, with its unit. */
  readonly distance = input('');
  /** How long a very short run was, once it is over. */
  readonly shortMs = input<number | null>(null);
  readonly race = input(false);
  readonly paused = input(false);
  protected readonly title = computed(() => {
    if (this.shortMs() !== null) return 'Keep this short run?';
    return this.race() ? 'End the race here?' : 'End this run?';
  });
  protected readonly outcome = computed(() => {
    const lasted = this.shortMs();
    if (lasted !== null) return `It lasted ${lastedText(lasted)}.`;
    const saved = `Your ${this.distance()} will be saved`;
    if (!this.race()) return `${saved}.`;
    return `${saved}, without a place.${this.paused() ? '' : ' The run goes on until you choose.'}`;
  });
  readonly answered = output<'end' | 'pause' | 'back' | 'keep' | 'discard'>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected close(): void {
    this.answered.emit(this.shortMs() === null ? 'back' : 'keep');
  }
}

function lastedText(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds >= 60) return clockText(ms);
  return `${seconds} second${seconds === 1 ? '' : 's'}`;
}
