// Acceptance Test
// Traces to: L2-082
// Description: data stays in the browser's database, survives a reload, and is safe from a newer version
import { expect, test } from '../../support/test';

interface Writer {
  put(area: string, key: string, value: unknown): void;
}
/** The part of the store the page is asked to use. */
interface Hooks {
  openStore(): Promise<{
    status: object;
    list(area: string): Promise<unknown[]>;
    transact(areas: string[], work: (writer: Writer) => void): Promise<object>;
  }>;
}

test('what is saved is still there after a reload', async ({ app, page }) => {
  await app.home.open();
  const saved = await page.evaluate(async () => {
    const store = await (window as unknown as { teloRunTest: Hooks }).teloRunTest.openStore();
    return {
      status: store.status,
      result: await store.transact(['weights'], (writer) =>
        writer.put('weights', '2026-12-31', { kg: 70 }),
      ),
    };
  });
  expect(saved).toEqual({ status: { mode: 'device', trouble: 'none' }, result: { kind: 'saved' } });
  await page.reload();
  const read = await page.evaluate(async () => {
    const store = await (window as unknown as { teloRunTest: Hooks }).teloRunTest.openStore();
    return store.list('weights');
  });
  expect(read).toEqual([{ kg: 70 }]);
});

test('data written by a newer version is left alone', async ({ app, page }) => {
  await app.home.open();
  const outcome = await page.evaluate(async () => {
    await new Promise<void>((done) => {
      const opening = indexedDB.open('telo-run', 9);
      opening.onsuccess = () => {
        opening.result.close();
        done();
      };
    });
    const store = await (window as unknown as { teloRunTest: Hooks }).teloRunTest.openStore();
    const databases = await indexedDB.databases();
    return { status: store.status, version: databases.find((d) => d.name === 'telo-run')?.version };
  });
  expect(outcome).toEqual({ status: { mode: 'memory', trouble: 'newerData' }, version: 9 });
});

test('blocked storage keeps the app working for the session', async ({ app, page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException('refused', 'SecurityError');
    };
  });
  await app.home.open();
  const status = await page.evaluate(async () => {
    const store = await (window as unknown as { teloRunTest: Hooks }).teloRunTest.openStore();
    await store.transact(['settings'], (writer) => writer.put('settings', 'app', {}));
    return { status: store.status, kept: await store.list('settings') };
  });
  expect(status).toEqual({ status: { mode: 'memory', trouble: 'blocked' }, kept: [{}] });
});
