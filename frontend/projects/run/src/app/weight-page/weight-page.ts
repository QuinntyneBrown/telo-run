import { FirstCalories } from '../session/first-calories';
import { ProgressNav } from '../progress-nav/progress-nav';
import type { OnDestroy, OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, MONOTONIC_CLOCK, type Release, type SaveResult } from '@telo-run/api';
import { Button, LineChart } from '@telo-run/components';
import {
  addWeight,
  chartSentence,
  deleteWeight,
  describeChange,
  describeGoal,
  poundsFromKg,
  readWeight,
  weightSummary,
  weightTrend,
  type Profile,
  type Units,
  type WeightEntry,
} from '@telo-run/domain';
import { ProfileRepository, SettingsRepository, WeightRepository } from '@telo-run/infrastructure';

const UNDO_MS = 8000;

const pad = (n: number): string => String(n).padStart(2, '0');
const today = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
const longDate = (date: string, withYear: boolean): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    ...(withYear && { year: 'numeric' }),
  });

/** The weight log: add, trend, total change and goal (L2-075, L2-076). */
@Component({
  selector: 'tr-weight-page',
  imports: [ProgressNav, Button, LineChart, RouterLink],
  templateUrl: './weight-page.html',
  styleUrl: './weight-page.scss',
})
export class WeightPage implements OnInit, OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly store = inject(LOCAL_STORE);
  private readonly firstCalories = inject(FirstCalories);
  private readonly weights = new WeightRepository(this.store);
  private readonly profiles = new ProfileRepository(this.store);
  private release: Release = () => undefined;

  protected readonly today = today();
  /** Unknown until the setting is read, so that a hidden weight never flashes up. */
  protected readonly hidden = signal<boolean | null>(null);
  protected readonly status = signal('');
  protected readonly problem = signal('');
  protected readonly removed = signal<WeightEntry | null>(null);
  protected readonly units = signal<Units>('metric');
  protected readonly unit = computed(() => (this.units() === 'metric' ? 'kg' : 'lb'));
  private readonly log = signal<readonly WeightEntry[]>([]);
  private readonly profile = signal<Profile>({
    heightCm: null,
    birthYear: null,
    sex: null,
    goalKg: null,
  });

  protected readonly entries = computed(() =>
    [...this.log()].reverse().map((entry) => ({
      date: entry.date,
      name: longDate(entry.date, true),
      text: this.show(entry.kg),
    })),
  );
  protected readonly goalKg = computed(() => this.profile().goalKg);
  protected readonly points = computed(() => this.asPoints(this.log()));
  protected readonly trendPoints = computed(() => this.asPoints(weightTrend(this.log())));
  protected readonly goalShown = computed(() => {
    const goal = this.goalKg();
    return goal === null ? null : this.convert(goal);
  });
  protected readonly trend = computed(() => {
    const latest = weightTrend(this.log()).at(-1);
    return latest && this.log().length > 1 ? this.show(latest.kg) : '';
  });
  protected readonly change = computed(() => {
    const { changeKg, since } = weightSummary(this.log(), this.goalKg());
    return changeKg === null || since === null
      ? ''
      : describeChange(this.convert(changeKg), longDate(since, false), this.unit());
  });
  protected readonly toGoal = computed(() => {
    const { toGoalKg } = weightSummary(this.log(), this.goalKg());
    return toGoalKg === null ? '' : describeGoal(this.convert(toGoalKg), this.unit());
  });
  protected readonly sentence = computed(() =>
    chartSentence(
      'Weight',
      this.log().map((entry) => this.convert(entry.kg)),
      (value) => `${value.toFixed(1)} ${this.unit()}`,
    ),
  );

  async ngOnInit(): Promise<void> {
    const { units, hideWeight } = await new SettingsRepository(this.store).read();
    this.units.set(units);
    const profile = await this.profiles.read();
    if (profile) this.profile.set(profile);
    this.log.set((await this.weights.all()).items);
    this.hidden.set(hideWeight);
  }

  protected async hide(hideWeight: boolean): Promise<void> {
    const settings = new SettingsRepository(this.store);
    const result = await settings.save({ ...(await settings.read()), hideWeight });
    if (this.saved(result)) this.hidden.set(hideWeight);
  }

  ngOnDestroy(): void {
    this.release();
  }

  protected async add(text: string, date: string): Promise<void> {
    this.say('');
    const kg = readWeight(text, this.units());
    if (kg === undefined) return this.refuseWeight();
    if (!date) return this.problem.set('Choose a date.');
    const added = addWeight(this.log(), { date, kg }, today());
    if (added.kind === 'inTheFuture') return this.problem.set('That date is in the future.');
    if (!this.saved(await this.weights.save({ date, kg }))) return;
    await this.firstCalories.fill(kg).catch(() => undefined);
    this.log.set(added.log);
    this.say(added.replaced ? 'Replaced the weight for that date.' : 'Added.');
  }

  protected async remove(date: string): Promise<void> {
    this.say('');
    const entry = this.log().find((other) => other.date === date);
    if (!entry || !this.saved(await this.weights.remove(date))) return;
    this.log.set(deleteWeight(this.log(), date));
    this.removed.set(entry);
    this.release();
    this.release = this.clock.every(UNDO_MS, () => {
      this.release();
      this.removed.set(null);
    });
  }

  protected async undo(): Promise<void> {
    const entry = this.removed();
    if (!entry || !this.saved(await this.weights.save(entry))) return;
    const added = addWeight(this.log(), entry, today());
    if (added.kind === 'added') this.log.set(added.log);
    this.release();
    this.removed.set(null);
  }

  protected async setGoal(text: string): Promise<void> {
    this.say('');
    const goalKg = text.trim() === '' ? null : readWeight(text, this.units());
    if (goalKg === undefined) return this.refuseWeight();
    const profile = { ...this.profile(), goalKg };
    if (this.saved(await this.profiles.save(profile))) this.profile.set(profile);
  }

  private refuseWeight(): void {
    const range = this.units() === 'metric' ? '25 to 300 kg' : '56 to 661 lb';
    this.problem.set(`Enter a weight from ${range}.`);
  }

  private say(status: string): void {
    this.status.set(status);
    this.problem.set('');
  }

  private saved(result: SaveResult): boolean {
    if (result.kind !== 'saved') this.problem.set('That was not saved. Try again.');
    return result.kind === 'saved';
  }

  private convert(kg: number): number {
    return this.units() === 'metric' ? kg : poundsFromKg(kg);
  }

  private show(kg: number): string {
    return `${this.convert(kg).toFixed(1)} ${this.unit()}`;
  }

  private asPoints(log: readonly WeightEntry[]) {
    return log.map((entry) => ({ x: Date.parse(entry.date), y: this.convert(entry.kg) }));
  }
}
