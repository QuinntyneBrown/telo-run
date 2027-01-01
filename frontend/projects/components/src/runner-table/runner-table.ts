import { Component, input } from '@angular/core';

export interface RunnerRow {
  place: number;
  id: string;
  name: string;
  kind: 'you' | 'simulated' | 'ghost';
  /** A gap or a time, in words. */
  value: string;
}

/** Everyone in the race, in order. */
@Component({
  selector: 'tr-runner-table',
  templateUrl: './runner-table.html',
  styleUrl: './runner-table.scss',
})
export class RunnerTable {
  readonly rows = input.required<readonly RunnerRow[]>();
  readonly valueHeading = input.required<string>();
}
