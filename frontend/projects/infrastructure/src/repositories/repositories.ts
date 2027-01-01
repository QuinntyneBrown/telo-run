import type { LocalStore, SaveResult } from '@telo-run/api';
import {
  checkDevice,
  checkPlaylist,
  checkProfile,
  checkWeight,
  cleanDeviceName,
  firstEntries,
  readSettings,
  type Checker,
  type PlaylistEntry,
  type Profile,
  type RememberedDevice,
  type Settings,
  type WeightEntry,
} from '@telo-run/domain';

/** What was read, and how many records failed their check and were left where they are. */
export interface ReadList<T> {
  items: T[];
  setAside: number;
}

function check<T>(values: readonly unknown[], checker: Checker<T>): ReadList<T> {
  const items = values.map(checker).filter((item): item is T => item !== undefined);
  return { items, setAside: values.length - items.length };
}

export class WeightRepository {
  constructor(private readonly store: LocalStore) {}

  async all(): Promise<ReadList<WeightEntry>> {
    return check(await this.store.list('weights'), checkWeight);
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
    return checkProfile(await this.store.read('profile', 'me'));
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
    return Array.isArray(stored) ? checkPlaylist(stored) : firstEntries();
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
    const stored = await this.store.read('settings', 'app');
    const settings = readSettings(stored);
    // Until the runner chooses, the browser's language decides (L2-028).
    if (stored === undefined && globalThis.navigator?.language === 'en-US')
      return { ...settings, units: 'imperial' };
    return settings;
  }

  save(item: Settings): Promise<SaveResult> {
    return this.store.transact(['settings'], (writer) => writer.put('settings', 'app', item));
  }
}

export class DeviceRepository {
  constructor(private readonly store: LocalStore) {}

  async all(): Promise<RememberedDevice[]> {
    return check(await this.store.list('devices'), checkDevice).items;
  }

  remember(item: RememberedDevice): Promise<SaveResult> {
    const clean = { ...item, name: cleanDeviceName(item.name) };
    return this.store.transact(['devices'], (writer) => writer.put('devices', item.id, clean));
  }

  forget(id: string): Promise<SaveResult> {
    return this.store.transact(['devices'], (writer) => writer.remove('devices', id));
  }
}
