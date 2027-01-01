import { Component, input } from '@angular/core';

/** Where each number of a run comes from, and what works it out (L2-027). */
@Component({
  selector: 'tr-metric-sources',
  templateUrl: './metric-sources.html',
  styleUrl: './metric-sources.scss',
})
export class MetricSources {
  /** "none", "simulated", or the name of the device that measured it. */
  readonly heartRate = input('none');
}
