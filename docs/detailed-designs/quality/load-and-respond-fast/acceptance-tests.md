# Acceptance tests: load and respond fast

Each scenario shall fail for the expected reason before the code of
[load and respond fast](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `first-screen.check.mjs` finds no build.

## Test data and page objects

Checks use the published build with empty storage, throttled by the browser's own tools. Playwright uses `RunPage`
with the test course.

## [L2-092](../../../specs/L2.md#l2-092-loading-and-response): Loading and response

### L2-092 AC1

> Given the first screen, when its transferred size is measured, then its JavaScript is at most 250 kB compressed and its other files at most 250 kB.

- **Proof:** Build check — `frontend/tools/checks/first-screen.check.mjs`
- **Test:** "the first screen is small"
- **Arrange:** Published build, empty cache.
- **Act:** Open `/` until its content shows, with the background download held.
- **Assert:** JavaScript is at most 250 kB and everything else at most 250 kB, compressed.
- **Failure and recovery:** An example over the limit fails and lists its largest files.

### L2-092 AC2

> Given a simulated Fast 4G network and a processor slowed 4 times, when the app is first opened, then its largest content shows within 2.5 seconds and layout shift is at most 0.1.

- **Proof:** Build check — `frontend/tools/checks/load-speed.check.mjs`
- **Test:** "the first screen shows soon and stays still"
- **Arrange:** Fast 4G and a processor slowed 4 times.
- **Act:** Open `/` five times with an empty cache.
- **Assert:** The median largest content is within 2.5 seconds, and layout shift at most 0.1.

### L2-092 AC3

> Given any press or key, when it is handled, then the screen responds within 200 ms at the 75th percentile, and during a run at the 95th for pause and speed.

- **Proof:** Playwright — `frontend/e2e/specs/quality/load-and-respond-fast.spec.ts`
- **Test:** "presses are answered within 200 ms"
- **Arrange:** A race on the test course with all readers on.
- **Act:** Press each control of each screen, then pause and speed 40 times in the run.
- **Assert:** The 75th percentile is at most 200 ms on all screens, and the 95th for pause and speed in the run.

### L2-092 AC4

> Given a second visit, when the app opens, then the first screen shows within 1 second on the build computer.

- **Proof:** Build check — `frontend/tools/checks/load-speed.check.mjs`
- **Test:** "the second visit is quick"
- **Arrange:** The same browser after the first visit.
- **Act:** Open `/` again five times.
- **Assert:** The median time to the first screen is at most 1 second.
