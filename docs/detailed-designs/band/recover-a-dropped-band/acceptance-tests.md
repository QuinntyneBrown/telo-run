# Acceptance tests: recover a dropped band

Each scenario shall fail for the expected reason before the code of
[recover a dropped band](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** heart rate keeps its last value after `band.dropOut()`.

## Test data and page objects

`RunPage`, `BandPage` and `MetricTile`. The `band` fixture drops and restores the simulated band.
`FakeGattServer` counts listeners in unit tests.

## [L2-008](../../../specs/L2.md#l2-008-dropped-connections): Dropped connections

### L2-008 AC1

> Given a connected device drops, when the browser reports the disconnection, then its state reads reconnecting within 1 second and its metrics stop counting as live.

- **Proof:** Playwright — `frontend/e2e/specs/band/recover-a-dropped-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "a drop shows within one second"
- **Arrange:** A race with the simulated band connected and heart rate shown.
- **Act:** `band.dropOut()`, then run the clock 1 second.
- **Assert:** The band state reads "Reconnecting" and heart rate reads "—". Pace and distance keep changing.

### L2-008 AC2

> Given a dropped device, when the app retries, then it waits 1, 2, 4, 8 and then 15 seconds between attempts, for as long as the run lasts, or for 2 minutes outside a run.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`
- **Test:** "the waits grow, then hold at 15 seconds"
- **Arrange:** `ManualClock` and a link that never reopens.
- **Act:** Drop the link and advance 90 seconds in a run, then repeat for 3 minutes outside a run.
- **Assert:** Attempts start 1, 3, 7, 15, 30, 45, 60, 75 and 90 seconds after the drop, given attempts that fail at once. Outside a run none starts after 120 seconds and the state is `failed`.

### L2-008 AC3

> Given a retry succeeds, when readings return, then the metrics and their source labels update without the runner doing anything and the run has not ended.

- **Proof:** Playwright — `frontend/e2e/specs/band/recover-a-dropped-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "readings return without a press"
- **Arrange:** The dropped band above.
- **Act:** `band.reconnect()`, then run the clock 5 seconds.
- **Assert:** Heart rate shows a number again with the source "simulated". The elapsed time never paused.
- **Failure and recovery:** The results of the run say the band was lost for part of it.

### L2-008 AC4

> Given retries are running, when the runner chooses to stop trying, then retries end and the run continues without heart rate.

- **Proof:** Playwright — `frontend/e2e/specs/band/recover-a-dropped-band.spec.ts`
- **Test:** "the runner can stop the retries"
- **Arrange:** The dropped band above.
- **Act:** Press "Stop trying", then run the clock 60 seconds.
- **Assert:** The state reads "Band not connected". The run's time and distance went on.
- **Failure and recovery:** "Connect band" on the run screen starts a new attempt.

### L2-008 AC5

> Given 50 drops and reconnections in one session, when the listeners on the device are counted, then there is exactly one per subscribed characteristic.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/gatt-subscriptions.spec.ts`
- **Test:** "fifty drops leave one listener"
- **Arrange:** `FakeGattServer` with heart rate, activity and battery.
- **Act:** Drop and reopen 50 times.
- **Assert:** The listener count is exactly 1 for each subscribed characteristic.
