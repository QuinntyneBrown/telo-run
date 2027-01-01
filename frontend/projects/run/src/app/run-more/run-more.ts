import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Icon, type IconName } from '@telo-run/components';
import {
  clockText,
  distanceText,
  paceInUnits,
  type RunSnapshot,
  type Units,
} from '@telo-run/domain';
import { sourceOf, type Metric } from '../metric-sources/source-of';
import { BandMonitor } from '../session/band-monitor';
import { Motion } from '../session/motion';

interface Item {
  metric: Metric;
  name: string;
  value: string;
  source: string;
  /** Shown beside the value where it is not plainly measured or worked out. */
  icon?: IconName;
}

/** The numbers that do not fit beside a race, and what is seldom pressed in one. */
@Component({
  selector: 'tr-run-more',
  imports: [Icon],
  templateUrl: './run-more.html',
  styleUrl: './run-more.scss',
})
export class RunMore {
  readonly run = input.required<RunSnapshot>();
  readonly units = input.required<Units>();
  /** What the band counted in this run, or null where it counted nothing. */
  readonly counted = input.required<{ steps: number; calories: number } | null>();
  readonly endRun = output();

  private readonly monitor = inject(BandMonitor);
  private readonly motion = inject(Motion);
  private readonly asked = signal<Metric | null>(null);

  protected readonly full = !!document.documentElement.requestFullscreen;
  protected readonly band = computed(() => {
    if (!this.motion.connected()) return 'not connected';
    return this.monitor.kind() === 'simulated' ? 'simulated' : 'connected';
  });
  private readonly device = computed(() => {
    if (!this.motion.connected()) return 'none';
    return this.monitor.kind() === 'simulated' ? 'simulated' : this.monitor.deviceName();
  });
  protected readonly source = computed(() => {
    const metric = this.asked();
    return metric && sourceOf(metric, this.device());
  });
  protected readonly items = computed<Item[]>(() => {
    const { runningMs, distanceM, averagePaceSeconds, kcal } = this.run();
    const counted = this.counted();
    const band = this.band() === 'connected' ? 'measured' : this.band();
    const flask = this.band() === 'simulated' ? { icon: 'flask-conical' as const } : {};
    return [
      { metric: 'time', name: 'Time', value: clockText(runningMs), source: 'measured' },
      {
        metric: 'average',
        name: 'Average pace',
        value: paceInUnits(averagePaceSeconds, this.units()).split(' ')[0]!,
        source: 'calculated',
      },
      {
        metric: 'distance',
        name: 'Distance run',
        value: distanceText(distanceM, this.units()),
        source: 'calculated',
      },
      {
        metric: 'calories',
        name: 'Calories',
        value: kcal === null ? '—' : `${Math.round(kcal)}`,
        source: kcal === null ? 'weight needed' : 'estimated',
        ...(kcal === null ? {} : { icon: 'calculator' as const }),
      },
      {
        metric: 'steps',
        name: 'Steps',
        value: counted ? counted.steps.toLocaleString('en-GB') : '—',
        source: band,
        ...flask,
      },
      {
        metric: 'bandCalories',
        name: "Band's calories",
        value: counted ? `${Math.round(counted.calories)}` : '—',
        source: band === 'measured' ? 'estimated by the band' : band,
        ...flask,
      },
    ];
  });

  protected ask(metric: Metric): void {
    this.asked.update((before) => (before === metric ? null : metric));
  }

  protected closeSource(): void {
    this.asked.set(null);
  }

  protected pressBand(): void {
    if (this.motion.connected()) this.ask('steps');
    else void this.motion.ready();
  }

  protected fullScreen(): void {
    // A browser may refuse, and then the run simply stays as it was.
    void (
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
    ).catch(() => undefined);
  }
}
