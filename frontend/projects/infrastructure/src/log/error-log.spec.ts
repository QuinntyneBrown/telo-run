// Acceptance Test
// Traces to: L2-091, L2-106
// Description: the last 200 errors stay on the device and hold names only
import { MemoryStore } from '../storage/memory-store';
import { ErrorLog } from './error-log';

describe('ErrorLog', () => {
  it('keeps the newest 200 in order', async () => {
    const log = new ErrorLog(new MemoryStore(), () => '2026-12-31T10:00:00.000Z');
    for (let index = 0; index < 205; index++) await log.write('storage', `event ${index}`);
    const entries = await log.read();
    expect(entries).toHaveLength(200);
    expect(entries[0]?.event).toBe('event 5');
    expect(entries.at(-1)?.event).toBe('event 204');
    await log.clear();
    expect(await log.read()).toEqual([]);
  });

  it('keeps an error name and no values from its message', async () => {
    const log = new ErrorLog(new MemoryStore(), () => '2026-12-31T10:00:00.000Z');
    await log.failure('run', new TypeError('weight 72.5 kg, device AA:BB'));
    const [entry] = await log.read();
    expect(entry).toEqual({ at: '2026-12-31T10:00:00.000Z', part: 'run', event: 'TypeError' });
    expect(JSON.stringify(entry)).not.toMatch(/72|AA:BB/);
  });

  it('numbers on after a reload, and never throws', async () => {
    const store = new MemoryStore();
    await new ErrorLog(store).write('a', 'one');
    await new ErrorLog(store).write('a', 'two');
    expect((await new ErrorLog(store).read()).map((entry) => entry.event)).toEqual(['one', 'two']);
    const broken = new ErrorLog({
      ...store,
      list: () => Promise.reject(new Error('closed')),
      transact: () => Promise.reject(new Error('closed')),
    } as never);
    await expect(broken.write('a', 'x')).resolves.toBeUndefined();
    await expect(broken.read()).resolves.toEqual([]);
  });
});
