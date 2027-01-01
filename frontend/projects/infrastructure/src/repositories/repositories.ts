import type { LocalStore, SaveResult } from '@telo-run/api';
import {
  cleanDeviceName,
  firstEntries,
  heightRange,
  longestName,
  maxEntries,
  videoIdFrom,
  watchAddress,
  weightRange,
  type PlaylistEntry,
  type Repeat,
  type Sex,
  type Units,
  type WeightEntry,
} from '@telo-run/domain';

export interface Profile {
  heightCm: number;
  birthYear: number | null;
  sex: Sex | null;
  goalKg: number | null;
}

export interface Settings {
  units: Units;
  music: 'none' | 'video' | 'audio';
  repeat: Repeat;
  /** The date the runner accepted YouTube's terms, or null. */
  youtubeAccepted: string | null;
  motion: 'device' | 'reduced';
  theme: 'device' | 'light' | 'dark';
}

export interface RememberedDevice {
  id: string;
  name: string;
  kind: 'band' | 'monitor';
}

/** What was read, and how many records failed their check and were left where they are. */
export interface ReadList<T> {
  items: T[];
  setAside: number;
}

const DEFAULTS: Settings = {
  units: 'metric',
  music: 'none',
  repeat: 'all',
  youtubeAccepted: null,
  motion: 'device',
  theme: 'device',
};

type Checker<T> = (value: unknown) => T | undefined;

const record = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : undefined;

const between = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && value >= min && value <= max;

const oneOf = <T extends string>(value: unknown, choices: readonly T[]): value is T =>
  typeof value === 'string' && (choices as readonly string[]).includes(value);

const day = /^\d{4}-\d{2}-\d{2}$/;

const weight: Checker<WeightEntry> = (value) => {
  const found = record(value);
  return found &&
    typeof found['date'] === 'string' &&
    day.test(found['date']) &&
    between(found['kg'], weightRange.min, weightRange.max)
    ? { date: found['date'], kg: found['kg'] }
    : undefined;
};

const profile: Checker<Profile> = (value) => {
  const found = record(value);
  if (!found || !between(found['heightCm'], heightRange.min, heightRange.max)) return undefined;
  const { birthYear, sex, goalKg } = found;
  return {
    heightCm: found['heightCm'],
    birthYear: between(birthYear, 1900, 2100) ? birthYear : null,
    sex: oneOf(sex, ['female', 'male'] as const) ? sex : null,
    goalKg: between(goalKg, weightRange.min, weightRange.max) ? goalKg : null,
  };
};

const entry: Checker<PlaylistEntry> = (value) => {
  const found = record(value);
  if (!found || typeof found['id'] !== 'string' || typeof found['videoId'] !== 'string')
    return undefined;
  if (
    videoIdFrom(watchAddress(found['videoId'])).kind !== 'video' ||
    typeof found['name'] !== 'string'
  )
    return undefined;
  return {
    id: found['id'],
    videoId: found['videoId'],
    name: found['name'].slice(0, longestName),
    unavailable: found['unavailable'] === true,
  };
};

const device: Checker<RememberedDevice> = (value) => {
  const found = record(value);
  return found &&
    typeof found['id'] === 'string' &&
    typeof found['name'] === 'string' &&
    oneOf(found['kind'], ['band', 'monitor'] as const)
    ? { id: found['id'], name: cleanDeviceName(found['name']), kind: found['kind'] }
    : undefined;
};

function check<T>(values: readonly unknown[], checker: Checker<T>): ReadList<T> {
  const items = values.map(checker).filter((item): item is T => item !== undefined);
  return { items, setAside: values.length - items.length };
}

export class WeightRepository {
  constructor(private readonly store: LocalStore) {}

  async all(): Promise<ReadList<WeightEntry>> {
    return check(await this.store.list('weights'), weight);
  }

  save(item: WeightEntry): Promise<SaveResult> {
    return this.store.transact(['weights'], (writer) => writer.put('weights', item.date, item));
  }

  remove(date: string): Promise<SaveResult> {
    return this.store.transact(['weights'], (writer) => writer.remove('weights', date));
  }
}

export class ProfileRepository {
  constructor(private readonly store: LocalStore) {}

  async read(): Promise<Profile | undefined> {
    return profile(await this.store.read('profile', 'me'));
  }

  save(item: Profile): Promise<SaveResult> {
    return this.store.transact(['profile'], (writer) => writer.put('profile', 'me', item));
  }
}

export class PlaylistRepository {
  constructor(private readonly store: LocalStore) {}

  /** A new runner has the two first entries. A list the runner emptied stays empty. */
  async read(): Promise<PlaylistEntry[]> {
    const stored = await this.store.read('playlist', 'entries');
    return Array.isArray(stored) ? check(stored, entry).items.slice(0, maxEntries) : firstEntries();
  }

  save(entries: readonly PlaylistEntry[]): Promise<SaveResult> {
    return this.store.transact(['playlist'], (writer) =>
      writer.put('playlist', 'entries', entries),
    );
  }
}

export class SettingsRepository {
  constructor(private readonly store: LocalStore) {}

  async read(): Promise<Settings> {
    const found = record(await this.store.read('settings', 'app')) ?? {};
    const units = found['units'];
    const music = found['music'];
    const repeat = found['repeat'];
    const motion = found['motion'];
    const theme = found['theme'];
    const accepted = found['youtubeAccepted'];
    return {
      units: oneOf(units, ['metric', 'imperial'] as const) ? units : DEFAULTS.units,
      music: oneOf(music, ['none', 'video', 'audio'] as const) ? music : DEFAULTS.music,
      repeat: oneOf(repeat, ['off', 'all', 'one'] as const) ? repeat : DEFAULTS.repeat,
      youtubeAccepted: typeof accepted === 'string' && day.test(accepted) ? accepted : null,
      motion: oneOf(motion, ['device', 'reduced'] as const) ? motion : DEFAULTS.motion,
      theme: oneOf(theme, ['device', 'light', 'dark'] as const) ? theme : DEFAULTS.theme,
    };
  }

  save(item: Settings): Promise<SaveResult> {
    return this.store.transact(['settings'], (writer) => writer.put('settings', 'app', item));
  }
}

export class DeviceRepository {
  constructor(private readonly store: LocalStore) {}

  async all(): Promise<RememberedDevice[]> {
    return check(await this.store.list('devices'), device).items;
  }

  remember(item: RememberedDevice): Promise<SaveResult> {
    const clean = { ...item, name: cleanDeviceName(item.name) };
    return this.store.transact(['devices'], (writer) => writer.put('devices', item.id, clean));
  }

  forget(id: string): Promise<SaveResult> {
    return this.store.transact(['devices'], (writer) => writer.remove('devices', id));
  }
}
