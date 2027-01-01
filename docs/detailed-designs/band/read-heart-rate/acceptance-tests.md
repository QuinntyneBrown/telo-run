# Acceptance tests: read heart rate

Each scenario shall fail for the expected reason before the code of
[read heart rate](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `decodeHeartRate()` returns nothing for `00 8E`.

## Test data and page objects

`RunPage`, `BandPage` and `MetricTile`. `FakeBluetooth` provides a monitor beside the simulated band.

## [L2-018](../../../specs/L2.md#l2-018-standard-heart-rate-monitors): Standard heart rate monitors

### L2-018 AC1

> Given a device with the Heart Rate Service (`0x180D`), when it is connected, then the app subscribes to Heart Rate Measurement (`0x2A37`).

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/heart-rate-monitor-driver.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "a monitor is subscribed to"
- **Arrange:** `FakeGattServer` with `0x180D`.
- **Act:** Connect.
- **Assert:** One subscription to `0x2A37` exists.

### L2-018 AC2

> Given the frames `00 8E` and `01 2C 01`, when they are decoded, then the values are 142 bpm and 300 bpm, and the second is rejected under L2-022.

- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/decode-heart-rate.spec.ts`
- **Test:** "8-bit and 16-bit values decode"
- **Arrange:** `00 8E` and `01 2C 01`.
- **Act:** Decode each, then pass each to the gate.
- **Assert:** The values are 142 and 300 bpm. The gate shows 142 and ignores 300.

### L2-018 AC3

> Given a frame whose flags say that skin contact is supported but not detected, when it arrives, then heart rate reads "—" with "No skin contact".

- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/heart-rate-gate.spec.ts`
- **Test:** "no skin contact hides the value"
- **Arrange:** A frame with flags `04`: contact supported and not detected.
- **Act:** Decode it and read the view.
- **Assert:** The view is `none` with `noSkinContact`, which the tile shows as "—" with "No skin contact".
- **Failure and recovery:** A frame with flags `06` shows its value again.

### L2-018 AC4

> Given a device with the Battery Service (`0x180F`), when it is connected, then its battery level shows on the band screen.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/heart-rate-monitor-driver.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "the monitor's battery is read"
- **Arrange:** A server with `0x180F` at 64 %.
- **Act:** Connect.
- **Assert:** `battery()` is `{ kind: 'level', percent: 64 }`.

## [L2-022](../../../specs/L2.md#l2-022-valid-and-stale-heart-rate): Valid and stale heart rate

### L2-022 AC1

> Given a heart rate reading, when it is outside 30 to 240 bpm, then it is ignored.

- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/heart-rate-gate.spec.ts`
- **Test:** "the range is 30 to 240"
- **Arrange:** Readings 29, 30, 240 and 241.
- **Act:** Accept each in a new gate.
- **Assert:** 30 and 240 are live. 29 and 241 give no value.

### L2-022 AC2

> Given no valid reading for 10 seconds from a standard monitor or 30 seconds from the band, when the metric updates, then it reads "—" with "Signal lost", never the old value.

- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/heart-rate-gate.spec.ts`; Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`
- **Test:** "an old value is never kept"
- **Arrange:** A monitor and a band, one reading each. In the browser, a band that falls silent while connected.
- **Act:** View the gate at 9.9 and 10 seconds for the monitor, 29.9 and 30 seconds for the band.
- **Assert:** The value turns to `signalLost` exactly at the limit. The run screen reads "—" and "Signal lost".

### L2-022 AC3

> Given readings return, when the first valid one arrives, then the value shows again within 1 second.

- **Proof:** Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`
- **Test:** "a returning signal shows within a second"
- **Arrange:** The silent band above.
- **Act:** Send 128 bpm and run the clock 1 second.
- **Assert:** Heart rate reads 128 with its source.

### L2-022 AC4

> Given both a band and a standard monitor are connected, when heart rate shows, then the standard monitor is used and the screen names it.

- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/heart-rate-gate.spec.ts`; Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`
- **Test:** "the monitor wins over the band"
- **Arrange:** Band at 130 and monitor at 142, both live.
- **Act:** View the gate, then let the monitor go stale.
- **Assert:** 142 is used and "Heart rate monitor" is named.
- **Failure and recovery:** After the monitor is stale, 130 is used and the band is named.

## [L2-023](../../../specs/L2.md#l2-023-band-battery): Band battery

### L2-023 AC1

> Given a band that reports its battery level, when it is connected, then the level shows in percent on the band screen.

- **Proof:** Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`
- **Test:** "the level shows in percent"
- **Arrange:** The simulated band at 80 %.
- **Act:** Open `/band`.
- **Assert:** "Battery 80 %" is visible.

### L2-023 AC2

> Given a level of 15 % or less, when it is first reported in a session, then one message says the band is low. In a run it does not cover the metrics or the pause control, and it leaves by itself after 8 seconds or when dismissed.

- **Proof:** Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`; Unit test — `frontend/projects/domain/src/heart-rate/battery-notice.spec.ts`
- **Test:** "one low-battery message in a session"
- **Arrange:** A race, with the band at 16 %.
- **Act:** Set the level to 15 %, then 14 %, and run the clock 8 seconds after the first message.
- **Assert:** "The band's battery is low" shows once. It overlaps neither the metrics nor Pause, and leaves after 8 seconds.
- **Failure and recovery:** Dismissing it hides it at once. A drop and a reconnection bring no second message.

### L2-023 AC3

> Given a band that reports no level, when the band screen shows, then it reads "Battery not reported", never 0 %.

- **Proof:** Playwright — `frontend/e2e/specs/band/read-heart-rate.spec.ts`
- **Test:** "an unknown level is not zero"
- **Arrange:** `FakeBluetooth` band without a Battery Service.
- **Act:** Connect and open `/band`.
- **Assert:** "Battery not reported" shows and "0 %" does not.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A value outside 30 to 240 bpm is ignored and does not refresh the time of the last valid reading. | [L2-022 AC1](#l2-022-ac1), [F1](#f1) |
| F2 | A stale source reads "—" with "Signal lost". The next valid value shows within 1 second. | [L2-022 AC2](#l2-022-ac2), [L2-022 AC3](#l2-022-ac3) |
| F3 | No skin contact reads "—" with "No skin contact", even while numbers arrive. | [L2-018 AC3](#l2-018-ac3) |
| F4 | When the monitor goes stale and the band is live, the band is used and named. | [L2-022 AC4](#l2-022-ac4) |
| F5 | A missing Battery Service reads "Battery not reported", never 0 %. | [L2-023 AC3](#l2-023-ac3) |

### F1

> A value outside 30 to 240 bpm is ignored and does not refresh the time of the last valid reading.

- **Traces to:** [L2-022](../../../specs/L2.md#l2-022-valid-and-stale-heart-rate)
- **Proof:** Unit test — `frontend/projects/domain/src/heart-rate/heart-rate-gate.spec.ts`
- **Test:** "a wrong value does not keep an old one alive"
- **Arrange:** A monitor that gives 142 bpm at 0 seconds.
- **Act:** Accept 250 bpm at 6 seconds. View the gate at 9.9 and at 10 seconds.
- **Assert:** The view is 142 at 9.9 seconds and `signalLost` at 10. 250 never shows.
- **Failure and recovery:** 143 bpm at 12 seconds makes the view live again.
