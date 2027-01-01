// Acceptance Test
// Traces to: L2-090, L2-082, L2-069, L2-007
// Description: stored records are validated, and a bad one is set aside without losing the rest
import { firstEntries } from '@telo-run/domain';
import { MemoryStore } from '../storage/memory-store';
import {
  DeviceRepository,
  PlaylistRepository,
  ProfileRepository,
  SettingsRepository,
  WeightRepository,
} from './repositories';

const put = async (
  store: MemoryStore,
  area: 'weights' | 'profile' | 'playlist' | 'devices',
  key: string,
  value: unknown,
) => store.transact([area], (writer) => writer.put(area, key, value));

describe('repositories', () => {
  it('keeps one weight a day and sets a damaged one aside', async () => {
    const store = new MemoryStore();
    const weights = new WeightRepository(store);
    await weights.save({ date: '2026-12-02', kg: 70 });
    await weights.save({ date: '2026-12-01', kg: 71 });
    await put(store, 'weights', 'x', { date: 'soon', kg: 'heavy' });
    await put(store, 'weights', '2026-12-03', { date: '2026-12-03', kg: 9000 });
    expect(await weights.all()).toEqual({
      items: [
        { date: '2026-12-01', kg: 71 },
        { date: '2026-12-02', kg: 70 },
      ],
      setAside: 2,
    });
    await weights.remove('2026-12-01');
    expect((await weights.all()).items).toHaveLength(1);
  });

  it('keeps a profile and refuses a damaged one', async () => {
    const store = new MemoryStore();
    const profiles = new ProfileRepository(store);
    expect(await profiles.read()).toBeUndefined();
    const profile = { heightCm: 175, birthYear: null, sex: null, goalKg: 68 };
    await profiles.save(profile);
    expect(await profiles.read()).toEqual(profile);
    await put(store, 'profile', 'me', { heightCm: '<script>' });
    expect(await profiles.read()).toBeUndefined();
  });

  it('gives a new runner the two first entries, and keeps an emptied list empty', async () => {
    const playlist = new PlaylistRepository(new MemoryStore());
    expect(await playlist.read()).toEqual(firstEntries());
    await playlist.save([]);
    expect(await playlist.read()).toEqual([]);
  });

  it('drops damaged playlist entries and cuts long names', async () => {
    const store = new MemoryStore();
    await put(store, 'playlist', 'entries', [
      { id: 'a', videoId: 'xfgZRgPkoME', name: 'x'.repeat(300), unavailable: false },
      { id: 'b', videoId: 'javascript:alert(1)', name: 'bad', unavailable: false },
      'nonsense',
    ]);
    const entries = await new PlaylistRepository(store).read();
    expect(entries).toHaveLength(1);
    expect(entries[0]?.name).toHaveLength(80);
  });

  it('preselects imperial units for the United States only, until the runner chooses', async () => {
    const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const settings = new SettingsRepository(new MemoryStore());
    expect((await settings.read()).units).toBe('imperial');
    await settings.save({ ...(await settings.read()), units: 'metric' });
    expect((await settings.read()).units).toBe('metric');
    language.mockRestore();
  });

  it('keeps settings with their defaults', async () => {
    const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
    const settings = new SettingsRepository(new MemoryStore());
    expect(await settings.read()).toMatchObject({ units: 'metric', music: 'none', repeat: 'all' });
    await settings.save({ ...(await settings.read()), units: 'imperial' });
    expect((await settings.read()).units).toBe('imperial');
    language.mockRestore();
  });

  it('remembers a device with a clean name, and forgets it', async () => {
    const devices = new DeviceRepository(new MemoryStore());
    await devices.remember({ id: 'abc', name: 'Band\u0007 one', kind: 'band' });
    expect(await devices.all()).toEqual([{ id: 'abc', name: 'Band one', kind: 'band' }]);
    await devices.forget('abc');
    expect(await devices.all()).toEqual([]);
  });
});
