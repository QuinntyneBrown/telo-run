# Acceptance tests: keep the run clock true

Each scenario shall fail for the expected reason before the code of
[keep the run clock true](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** a change of the device clock moves the elapsed time.

## Test data and page objects

`RunPage` and `MessageArea`. `clock` drives page time, and a test hook sends heartbeats with chosen gaps.
`FakeWakeLock` replaces `navigator.wakeLock` with `addInitScript`.

## [L2-094](../../../specs/L2.md#l2-094-accurate-time): Accurate time

### L2-094 AC1

> Given a run, when time is measured, then it comes from a clock that never goes back or jumps, and a change of the device's clock or time zone does not affect it.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/clock/browser-clock.spec.ts`; Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`
- **Test:** "the wall clock has no effect"
- **Arrange:** A run at 1 minute.
- **Act:** Move the fake wall clock back 1 hour and change the time zone, then run 10 seconds.
- **Assert:** Elapsed time reads 01:10. No code of the engine or session reads `Date`.

### L2-094 AC2

> Given a two-hour run, when its time is compared with a reference clock, then it differs by at most 0.5 seconds.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "two hours stay within half a second"
- **Arrange:** A reference counter and ticks with seeded jitter from 0 to 60 seconds.
- **Act:** Advance 7,200 seconds.
- **Assert:** Running time differs from the reference by at most 0.5 seconds.

### L2-094 AC3

> Given the device sleeps during a run, when it wakes, then the run is paused at the moment it slept, and the app says so.

- **Proof:** Unit test — `frontend/projects/domain/src/run/sleep-detector.spec.ts`; Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`
- **Test:** "a sleep pauses the run at that moment"
- **Arrange:** A run at 05:00.
- **Act:** Send a heartbeat 40 minutes after the last.
- **Assert:** The run is paused at 05:00, and "Paused when the device slept" shows.
- **Failure and recovery:** Resume counts down and continues from 05:00. A gap of 5 seconds does not pause.

### L2-094 AC4

> Given tests, when they need time to pass, then the clock can be driven faster without fixed waits.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`
- **Test:** "tests drive the clock"
- **Arrange:** A 5 km race at 12 km/h.
- **Act:** `clock.run('00:25:00')`.
- **Assert:** Results open. The spec contains no fixed wait, and the test ends in under 30 seconds of real time.

## [L2-095](../../../specs/L2.md#l2-095-screen-stays-on): Screen stays on

### L2-095 AC1

> Given a run, when the browser supports it, then the screen is kept awake, also after the tab was hidden and shown again.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`; Unit test — `frontend/projects/run/src/run/wake-policy.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "the screen is kept awake"
- **Arrange:** `FakeWakeLock`.
- **Act:** Start a run, hide the page, then show it.
- **Assert:** One lock is held, lost when hidden and asked for again when shown.

### L2-095 AC2

> Given the run ends or is paused for 10 minutes, when that happens, then the screen is allowed to sleep.

- **Proof:** Unit test — `frontend/projects/run/src/run/wake-policy.spec.ts`; Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`
- **Test:** "the screen may sleep afterwards"
- **Arrange:** A held lock.
- **Act:** End one run. Pause another and run the clock 10 minutes.
- **Assert:** The lock is released at the end, and at 10 minutes of pause.
- **Failure and recovery:** Resuming asks for it again.

### L2-095 AC3

> Given a browser that refuses or lacks the feature, when a run starts, then one message suggests changing the device's sleep setting, and the run is not affected.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-run-clock-true.spec.ts`
- **Test:** "a refusal costs one message"
- **Arrange:** `request()` rejects, or `wakeLock` is missing.
- **Act:** Start a run, hide and show the page twice.
- **Assert:** One message suggests the device's sleep setting. The time never stops.
