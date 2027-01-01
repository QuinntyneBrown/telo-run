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

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A retry that does not finish in 15 seconds counts as failed, and the next wait starts. | [L2-008 AC2](#l2-008-ac2), [F1](#f1) |
| F2 | "Stop trying" cancels the pending timer and any open attempt. The state becomes `notConnected`. | [L2-008 AC4](#l2-008-ac4), [F2](#f2) |
| F3 | Outside a run the plan ends after 2 minutes with the state `failed` and "Try again". | [L2-008 AC2](#l2-008-ac2), [F3](#f3) |
| F4 | A drop during start-up is part of the connect attempt and not a drop (L2-006). | [F4](#f4) |
| F5 | Disconnecting by choice removes the drop listener first, so it starts no retry. | [L2-006 AC7](../connect-a-band/acceptance-tests.md#l2-006-ac7), [F5](#f5) |

### F1

> A retry that does not finish in 15 seconds counts as failed, and the next wait starts.

- **Traces to:** [L2-008](../../../specs/L2.md#l2-008-dropped-connections)
- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`
- **Test:** "an attempt that hangs is given up after 15 seconds"
- **Arrange:** `ManualClock`, a run in progress, and a link whose first two attempts never answer.
- **Act:** Drop the link and advance 37 seconds.
- **Assert:** Attempts start at 1, 18 and 37 seconds: each is given 15 seconds, then the next wait of 2 or 4 seconds begins. Only one attempt is open at a time.
- **Failure and recovery:** The third attempt answers, and the state is `connected`.

### F2

> "Stop trying" cancels the pending timer and any open attempt. The state becomes `notConnected`.

- **Traces to:** [L2-008](../../../specs/L2.md#l2-008-dropped-connections)
- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`
- **Test:** "stopping ends the wait and the open attempt"
- **Arrange:** A dropped link, once during a wait and once during an open attempt.
- **Act:** Stop the retries, advance 60 seconds, then let the open attempt answer late.
- **Assert:** No attempt starts after the stop. The late link is disconnected at once, and the state stays `notConnected`.
- **Failure and recovery:** Connecting again by choice gives `connected`.

### F3

> Outside a run the plan ends after 2 minutes with the state `failed` and "Try again".

- **Traces to:** [L2-008](../../../specs/L2.md#l2-008-dropped-connections)
- **Proof:** Playwright — `frontend/e2e/specs/band/recover-a-dropped-band.spec.ts`
- **Test:** "outside a run the retries end with a way back"
- **Arrange:** `/band` with the simulated band connected and no run.
- **Act:** `band.dropOut()`, then run the clock 2 minutes and 15 seconds.
- **Assert:** The state reads "Reconnecting", then "Failed" with "Try again".
- **Failure and recovery:** The band answers again. "Try again" leads to "Connected".

### F4

> A drop during start-up is part of the connect attempt and not a drop (L2-006).

- **Traces to:** [L2-006](../../../specs/L2.md#l2-006-finding-and-connecting-a-device)
- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/web-bluetooth-connector.spec.ts`
- **Test:** "a drop while connecting is a failed attempt"
- **Arrange:** `FakeGattServer` that disconnects while its services are read.
- **Act:** Connect, then advance 60 seconds.
- **Assert:** The result is `noAnswer`, and the reconnector has made 0 attempts.
- **Failure and recovery:** A second `connect()` to a server that stays gives `connected`.

### F5

> Disconnecting by choice removes the drop listener first, so it starts no retry.

- **Traces to:** [L2-008](../../../specs/L2.md#l2-008-dropped-connections)
- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-reconnector.spec.ts`
- **Test:** "a chosen disconnection starts no retry"
- **Arrange:** A connected link over `FakeGattServer`, which raises `gattserverdisconnected` for any disconnection.
- **Act:** Disconnect by choice and advance 60 seconds.
- **Assert:** The state is `notConnected` and 0 attempts were made.
- **Failure and recovery:** Connect again, then drop the link without a choice. The first attempt starts after 1 second.
