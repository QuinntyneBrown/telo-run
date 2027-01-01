import { Injectable } from '@angular/core';
import type { EffortSource } from '@telo-run/api';

const REST = { speedKmh: 0, inclinePercent: 0 };

/** What the simulated band follows: the speed of the run, and rest outside it. */
@Injectable({ providedIn: 'root' })
export class RunEffort implements EffortSource {
  private current = REST;

  effort(): { speedKmh: number; inclinePercent: number } {
    return this.current;
  }

  set(speedKmh: number, inclinePercent: number): void {
    this.current = { speedKmh, inclinePercent };
  }

  rest(): void {
    this.current = REST;
  }
}
