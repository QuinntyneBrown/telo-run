import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Button } from '../button/button';
import { HoldRepeat } from './hold-repeat';

const LOWEST = 4;
const HIGHEST = 16;

/** The speed the runner reads from the console. It tells its owner what was pressed and changes nothing itself. */
@Component({
  selector: 'tr-speed-control',
  imports: [Button, HoldRepeat],
  templateUrl: './speed-control.html',
  styleUrl: './speed-control.scss',
  host: { '(keydown.escape)': 'close()' },
})
export class SpeedControl {
  readonly speedKmh = input.required<number>();
  /** How much to add, in km/h. */
  readonly stepped = output<number>();
  readonly chosen = output<number>();

  protected readonly text = computed(() => this.speedKmh().toFixed(1));
  protected readonly open = signal(false);
  protected readonly speeds = Array.from(
    { length: HIGHEST - LOWEST + 1 },
    (_, index) => LOWEST + index,
  );
  private readonly value = viewChild.required('value', { read: ElementRef<HTMLButtonElement> });

  protected choose(speedKmh: number): void {
    this.chosen.emit(speedKmh);
    this.close();
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.value().nativeElement.focus();
  }
}
