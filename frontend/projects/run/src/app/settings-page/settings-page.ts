import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, type SaveResult } from '@telo-run/api';
import { Button } from '@telo-run/components';
import {
  heightFromImperial,
  parseDecimal,
  poundsFromKg,
  readHeight,
  readWeight,
  strideFor,
  strideRange,
  weightOn,
  type Profile,
  type Settings,
  type Sex,
  type Units,
} from '@telo-run/domain';
import { ProfileRepository, SettingsRepository, WeightRepository } from '@telo-run/infrastructure';
import { Motion } from '../session/motion';
import { FirstCalories } from '../session/first-calories';
import { OfflineCourse } from '../session/offline-course';
import { Theme } from '../session/theme';

const today = (): string => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
};

/** Units, and height, weight, birth year and sex (L2-028, L2-074). */
@Component({
  selector: 'tr-settings-page',
  imports: [Button, RouterLink],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
})
export class SettingsPage implements OnInit {
  private readonly store = inject(LOCAL_STORE);
  protected readonly theme = inject(Theme);
  protected readonly offline = inject(OfflineCourse);
  private readonly firstCalories = inject(FirstCalories);
  private readonly runner = inject(Motion);
  /** One step, in the runner's units. */
  protected readonly stride = signal({ walk: '', run: '' });
  protected readonly themes = [
    { value: 'device', name: 'As the device' },
    { value: 'light', name: 'Day' },
    { value: 'dark', name: 'Night' },
  ] as const;
  protected readonly motions = [
    { value: 'device', name: 'Same as the device' },
    { value: 'reduced', name: 'Reduced' },
    { value: 'full', name: 'Full' },
  ] as const;
  protected readonly motion = signal<Settings['motion']>('device');
  protected readonly courseViews = [
    { value: 'live', name: 'Live course' },
    { value: 'simple', name: 'Simple view' },
  ] as const;
  protected readonly qualities = [
    { value: 'low', name: 'Low' },
    { value: 'medium', name: 'Medium' },
    { value: 'high', name: 'High' },
    { value: 'ultra', name: 'Ultra' },
  ] as const;
  protected readonly courseView = signal<Settings['courseView']>('live');
  protected readonly quality = signal<Settings['quality']>('medium');
  private readonly settings = new SettingsRepository(this.store);
  private readonly profiles = new ProfileRepository(this.store);
  private readonly weights = new WeightRepository(this.store);
  private profile: Profile = { heightCm: null, birthYear: null, sex: null, goalKg: null };

  protected readonly units = signal<Units>('metric');
  protected readonly shortcuts = signal(true);
  protected readonly status = signal('');
  protected readonly problem = signal('');
  protected readonly shown = signal({
    cm: '',
    feet: '',
    inches: '',
    weight: '',
    year: '',
    sex: '',
  });

  async ngOnInit(): Promise<void> {
    void this.offline.start();
    const { units, shortcuts, courseView, quality, motion } = await this.settings.read();
    this.motion.set(motion);
    this.courseView.set(courseView);
    this.quality.set(quality);
    this.units.set(units);
    this.shortcuts.set(shortcuts);
    this.profile = (await this.profiles.read()) ?? this.profile;
    await this.show();
  }

  protected async chooseUnits(units: Units): Promise<void> {
    this.say('');
    const result = await this.settings.save({ ...(await this.settings.read()), units });
    if (!this.saved(result)) return;
    this.units.set(units);
    await this.show();
    this.say('Saved.');
  }

  protected async chooseTheme(theme: Settings['theme']): Promise<void> {
    this.say('');
    const result = await this.settings.save({ ...(await this.settings.read()), theme });
    if (!this.saved(result)) return;
    this.theme.apply(theme);
    this.say('Saved.');
  }

  protected async chooseCourse(
    choice: Partial<Pick<Settings, 'courseView' | 'quality' | 'motion'>>,
  ): Promise<void> {
    this.say('');
    const next = { ...(await this.settings.read()), ...choice };
    if (!this.saved(await this.settings.save(next))) return;
    this.courseView.set(next.courseView);
    this.quality.set(next.quality);
    this.motion.set(next.motion);
    this.say('Saved.');
  }

  protected async chooseShortcuts(shortcuts: boolean): Promise<void> {
    this.say('');
    const result = await this.settings.save({ ...(await this.settings.read()), shortcuts });
    if (!this.saved(result)) return;
    this.shortcuts.set(shortcuts);
    this.say('Saved.');
  }

  protected async save(form: HTMLFormElement): Promise<void> {
    this.say('');
    const typed = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
    const metric = this.units() === 'metric';

    let heightCm: number | null = null;
    if (metric ? typed('cm') : typed('feet')) {
      const read = metric
        ? readHeight(typed('cm'), 'metric')
        : heightFromImperial(typed('feet'), typed('inches') || '0');
      if (read === undefined) {
        this.problem.set(
          `Enter a height from ${metric ? '100 to 250 cm' : '3 ft 4 in to 8 ft 2 in'}.`,
        );
        return;
      }
      heightCm = read;
    }
    const kg = typed('weight') ? readWeight(typed('weight'), this.units()) : null;
    if (kg === undefined) {
      this.problem.set(`Enter a weight from ${metric ? '25 to 300 kg' : '56 to 661 lb'}.`);
      return;
    }
    const year = typed('year') ? parseDecimal(typed('year')) : null;
    const thisYear = new Date().getFullYear();
    if (year === undefined || (year !== null && (year < 1900 || year > thisYear))) {
      this.problem.set(`Enter a birth year from 1900 to ${thisYear}.`);
      return;
    }
    const sex = typed('sex');

    const profile: Profile = {
      ...this.profile,
      heightCm,
      birthYear: year,
      sex: sex === 'female' || sex === 'male' ? (sex as Sex) : null,
    };
    if (!this.saved(await this.profiles.save(profile))) return;
    this.profile = profile;
    await this.runner.useStride();
    if (kg !== null && typed('weight') !== this.shown().weight) {
      if (!this.saved(await this.weights.save({ date: today(), kg }))) return;
      await this.firstCalories.fill(kg).catch(() => undefined);
    }
    await this.show();
    this.say('Saved.');
  }

  protected async saveStride(walk: string, run: string): Promise<void> {
    this.say('');
    const metric = this.units() === 'metric';
    const [walkCm, runCm] = [walk, run].map((typed) => {
      const value = parseDecimal(typed);
      const cm = value === undefined ? Number.NaN : value * (metric ? 1 : 2.54);
      return cm >= strideRange.min && cm <= strideRange.max ? Math.round(cm * 10) / 10 : null;
    });
    if (!walkCm || !runCm) {
      this.problem.set(`Enter a stride from ${metric ? '30 to 200 cm' : '12 to 78 in'}.`);
      return;
    }
    const stride = { walkCm, runCm };
    if (!this.saved(await this.settings.save({ ...(await this.settings.read()), stride }))) return;
    await this.runner.useStride();
    await this.show();
    this.say('Saved.');
  }

  private async show(): Promise<void> {
    const metric = this.units() === 'metric';
    const stride = (await this.settings.read()).stride ?? strideFor(this.profile.heightCm);
    const length = (cm: number) => String(Math.round((metric ? cm : cm / 2.54) * 10) / 10);
    this.stride.set({ walk: length(stride.walkCm), run: length(stride.runCm) });
    const { heightCm, birthYear, sex } = this.profile;
    const kg = weightOn((await this.weights.all()).items, today());
    const inches = heightCm === null ? null : Math.round(heightCm / 2.54);
    this.shown.set({
      cm: heightCm === null ? '' : String(Math.round(heightCm)),
      feet: inches === null ? '' : String(Math.floor(inches / 12)),
      inches: inches === null ? '' : String(inches % 12),
      weight: kg === null ? '' : (metric ? kg : poundsFromKg(kg)).toFixed(1),
      year: birthYear === null ? '' : String(birthYear),
      sex: sex ?? '',
    });
  }

  private say(status: string): void {
    this.status.set(status);
    this.problem.set('');
  }

  private saved(result: SaveResult): boolean {
    if (result.kind !== 'saved') this.problem.set('That was not saved. Try again.');
    return result.kind === 'saved';
  }
}
