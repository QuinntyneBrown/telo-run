// Acceptance Test
// Traces to: L2-095
// Description: the screen is held awake, asked again after a system release, and a refusal is a state
import { WakeLockScreen } from './wake-lock-screen';

function fakes() {
  const page = { visibilityState: 'visible', listener: () => undefined as void };
  const doc = {
    get visibilityState() {
      return page.visibilityState as DocumentVisibilityState;
    },
    addEventListener: (_: string, listener: () => void) => void (page.listener = listener),
    removeEventListener: () => void (page.listener = () => undefined),
  };
  let requests = 0;
  let systemRelease = () => undefined as void;
  const lock = {
    request: async () => {
      requests++;
      return {
        release: async () => systemRelease(),
        addEventListener: (_: string, listener: () => void) => void (systemRelease = listener),
      };
    },
  };
  return { page, doc, lock, requests: () => requests, system: () => systemRelease() };
}

describe('WakeLockScreen', () => {
  it('holds, asks again when the tab is shown, and releases', async () => {
    const f = fakes();
    const screen = new WakeLockScreen(f.lock, f.doc);
    await screen.hold();
    expect(screen.state()).toBe('held');
    f.system();
    expect(screen.state()).toBe('released');
    f.page.listener();
    await Promise.resolve();
    await Promise.resolve();
    expect(f.requests()).toBe(2);
    await screen.release();
    expect(screen.state()).toBe('released');
    f.page.listener();
    expect(f.requests()).toBe(2);
  });

  it('says unavailable when there is no lock or it is refused', async () => {
    const none = new WakeLockScreen(undefined, fakes().doc);
    await none.hold();
    expect(none.state()).toBe('unavailable');
    const refused = new WakeLockScreen(
      { request: async () => Promise.reject(new Error('battery saver')) },
      fakes().doc,
    );
    await refused.hold();
    expect(refused.state()).toBe('unavailable');
  });
});
