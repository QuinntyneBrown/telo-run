# Acceptance tests: read the FitPro band

Each scenario shall fail for the expected reason before the code of
[read the FitPro band](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `decode()` does not exist, then returns no value for the sample frame.

## Test data and page objects

Unit tests use `FakeGattServer`, which replays frames and records writes. Playwright uses `FakeBluetooth`
with the same frames. Frames come from the published samples, never from a person's recording.

## [L2-017](../../../specs/L2.md#l2-017-only-known-commands-reach-the-band): Only known commands reach the band

### L2-017 AC1

> Given the band driver, when any write is attempted, then it is refused unless the characteristic is `6e400002-b5a3-f393-e0a9-e50e24dcca9d` and the command is on the driver's fixed list of documented start-up, heart rate, activity and acknowledgement frames.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-command-gate.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/fitpro-band.spec.ts`
- **Test:** "only listed frames reach one characteristic"
- **Arrange:** The fixed list, plus 1,000 random frames and two other characteristics.
- **Act:** Pass each to the gate, then write each through the driver.
- **Assert:** Listed frames on `6e400002-…` are allowed. Everything else is refused, and `FakeGattServer` records none of it.
- **Failure and recovery:** After a refusal the driver still streams heart rate.

### L2-017 AC2

> Given device requests, when their services are listed, then no firmware-update service is included, among them `00010203-0405-0607-0809-0a0b0c0d1912` and `0xFE59`, and an automated test fails if one is added.

- **Proof:** Build check — `frontend/tools/checks/bluetooth-services.check.mjs`
- **Test:** "no firmware-update service is ever requested"
- **Arrange:** Source of every library.
- **Act:** Collect each UUID in the code and each `services` or `optionalServices` list.
- **Assert:** Neither `00010203-0405-0607-0809-0a0b0c0d1912`, `0xFE59` nor any service missing from the allowed list appears. A saved bad example makes the check fail.

### L2-017 AC3

> Given the standard heart rate driver, when it runs, then it writes nothing except the browser's own subscription.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/heart-rate-monitor-driver.spec.ts`
- **Test:** "the monitor driver writes nothing"
- **Arrange:** `FakeGattServer` as a heart rate monitor.
- **Act:** Connect, stream, drop, reconnect and disconnect.
- **Assert:** The server records 0 value writes. Only `startNotifications()` and `stopNotifications()` were called.

## [L2-019](../../../specs/L2.md#l2-019-one-band-interface-two-implementations): One band interface, two implementations

### L2-019 AC1

> Given the band interface, when its implementations are counted, then there are exactly two: the simulated band and the Web Bluetooth FitPro driver, and both pass the same contract tests for connecting, streaming, dropping, reconnecting, battery level and disconnecting.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-contract.spec.ts`; Build check — `frontend/tools/checks/band-implementations.check.mjs`
- **Test:** "both bands pass one contract"
- **Arrange:** `FitProBand` over `FakeGattServer`, and `SimulatedBand`.
- **Act:** Run the shared suite: connect, stream, drop, reconnect, battery and disconnect.
- **Assert:** Both pass each case. The check finds exactly 2 classes that implement `Band`.

### L2-019 AC2

> Given any screen or run code, when its imports are checked, then it depends only on the interface and never on an implementation or on Web Bluetooth.

- **Proof:** Build check — `frontend/tools/checks/library-imports.check.mjs`
- **Test:** "screens know only the interface"
- **Arrange:** Import graph of `run` pages, `components` and the run engine.
- **Act:** Look for a band implementation or a Web Bluetooth type.
- **Assert:** None is found outside `infrastructure` and the provider file.

### L2-019 AC3

> Given the interface, when a reading is delivered, then it carries its value, time, source and whether it is simulated.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/band-contract.spec.ts`
- **Test:** "each reading says what it is"
- **Arrange:** Both implementations, streaming.
- **Act:** Take one heart rate and one totals reading.
- **Assert:** Each has a value, a clock time, a device name and `simulated`. It is true only for the simulated band.

## [L2-020](../../../specs/L2.md#l2-020-fitpro-band-driver): FitPro band driver

### L2-020 AC1

> Given a FitPro band, when it is connected, then the driver uses the UART-style service `6e400001-b5a3-f393-e0a9-e50e24dcca9d`, writes to `6e400002-…` and listens to `6e400003-…`.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/fitpro-band.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "the driver uses the UART-style service"
- **Arrange:** `FakeGattServer` with the FitPro service.
- **Act:** Connect.
- **Assert:** The server saw service `6e400001-…`, a subscription to `6e400003-…` and writes to `6e400002-…` only.

### L2-020 AC2

> Given a command, when it is built, then it is `CD`, the 16-bit big-endian count of the bytes that follow, the group, `01`, the command, the 16-bit big-endian payload length and the payload, sent in pieces of at most 20 bytes.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-frames.spec.ts`
- **Test:** "commands have the documented layout"
- **Arrange:** Payloads of 0, 1, 12 and 40 bytes.
- **Act:** `command()`, then `pieces()`.
- **Assert:** Header, both big-endian lengths, group, `01` and command match byte for byte. No piece is longer than 20 bytes, and joined pieces equal the frame.

### L2-020 AC3

> Given live heart rate is wanted, when the band is ready, then the driver writes `CD 00 06 12 01 18 00 01 01`, and when it is no longer wanted it writes the same frame with a last byte of `00`.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/fitpro-band.spec.ts`
- **Test:** "heart rate is turned on and off"
- **Arrange:** A ready band.
- **Act:** Want heart rate, then stop wanting it.
- **Assert:** The writes are `CD 00 06 12 01 18 00 01 01`, then the same with a last byte of `00`.
- **Failure and recovery:** A failed off write still ends in `notConnected`.

### L2-020 AC4

> Given the frame `CD 00 11 15 01 0E 00 0C 2A F8 00 01 00 00 31 2C 62 75 54 47`, when it is decoded, then heart rate is 71 bpm, and the other body readings in it are neither shown nor stored outside a diagnostic recording.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-frames.spec.ts`
- **Test:** "the sample frame reads 71 bpm"
- **Arrange:** `CD 00 11 15 01 0E 00 0C 2A F8 00 01 00 00 31 2C 62 75 54 47`.
- **Act:** `decode(frame)`.
- **Assert:** The result is `{ kind: 'heartRate', bpm: 71 }` with no other field.

### L2-020 AC5

> Given a day-totals frame (group `15`, command `0C`) of at least 20 bytes, when it is decoded, then steps are the 32-bit big-endian value at offset 10 and calories the 16-bit big-endian value at offset 18, counting from 0.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-frames.spec.ts`
- **Test:** "day totals give steps and calories"
- **Arrange:** A 20-byte frame, group `15`, command `0C`, with `00 00 13 88` at 10 and `00 FA` at 18.
- **Act:** `decode(frame)`.
- **Assert:** Steps are 5,000 and calories 250. A 19-byte frame returns nothing.

### L2-020 AC6

> Given a frame with a wrong header, a wrong length or too few bytes for its fields, when it arrives, then it is ignored without an error reaching the runner and is counted in diagnostics.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-assembler.spec.ts`
- **Test:** "a malformed frame is counted, not shown"
- **Arrange:** Wrong header, wrong length, and a cut frame followed by a good one.
- **Act:** Push each.
- **Assert:** `rejected` rises by 1 each time, nothing is thrown, and the good frame still decodes.

### L2-020 AC7

> Given heart rate has been requested, when no value arrives for 30 seconds, then the driver requests it again, at most once every 30 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/band/read-the-fitpro-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/fitpro-band.spec.ts`
- **Test:** "silence brings one new request each 30 seconds"
- **Arrange:** `FakeBluetooth` that sends one value, then nothing.
- **Act:** Run the clock 95 seconds.
- **Assert:** Requests go out at 30, 60 and 90 seconds. Heart rate on `/run` reads "—" with "Signal lost".
- **Failure and recovery:** A value after the third request shows within 1 second.

### L2-020 AC8

> Given the FitPro facts, when `docs/hardware-checks.md` is read, then every uncertain byte is listed with the interpretation chosen and its source.

- **Proof:** Unit test — `frontend/projects/domain/src/fitpro/fitpro-facts.spec.ts`
- **Test:** "every uncertain byte is on the hardware list"
- **Arrange:** `FITPRO_FACTS` entries marked uncertain, and the text of `docs/hardware-checks.md`.
- **Act:** Compare them.
- **Assert:** Each entry's identifier, interpretation and source address appear in the document.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A frame with a wrong header, wrong length or too few bytes is ignored and counted. The count shows only in diagnostics. | [L2-020 AC5](#l2-020-ac5), [L2-020 AC6](#l2-020-ac6), [F1](#f1) |
| F2 | After 30 seconds without a heart rate value the driver sends heart rate on again, at most once every 30 seconds. Silence for 60 seconds brings the help text back (L2-021). | [L2-020 AC7](#l2-020-ac7), [L2-021 AC2](../connect-a-band/acceptance-tests.md#l2-021-ac2) |
| F3 | A refused write throws in tests and is logged in the published app. The band stays connected. | [L2-017 AC1](#l2-017-ac1), [F3](#f3) |
| F4 | A failed heart rate off frame does not stop the disconnection. | [L2-020 AC3](#l2-020-ac3) |

### F1

> A frame with a wrong header, wrong length or too few bytes is ignored and counted. The count shows only in diagnostics.

- **Traces to:** [L2-020](../../../specs/L2.md#l2-020-fitpro-band-driver)
- **Proof:** Playwright — `frontend/e2e/specs/band/read-the-fitpro-band.spec.ts`
- **Test:** "bad frames stay out of the run"
- **Arrange:** A `FakeBluetooth` band that has sent 71 bpm, with a run in progress.
- **Act:** Send a frame with a wrong header, one with a wrong length and one that is cut short. End the run and open diagnostics on `/band`.
- **Assert:** Heart rate reads 71 after each frame, and no message shows in the run. Diagnostics shows 3 ignored frames.
- **Failure and recovery:** In a second run, a bad frame followed by a good one with 72 bpm shows 72 within 1 second.

### F3

> A refused write throws in tests and is logged in the published app. The band stays connected.

- **Traces to:** [L2-017](../../../specs/L2.md#l2-017-only-known-commands-reach-the-band)
- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/fitpro-band.spec.ts`
- **Test:** "a refused write is loud in tests and quiet in the app"
- **Arrange:** `FitProBand` over `FakeGattServer`, once with the test setting and once with the published one. Its start-up list holds one frame that is not allowed.
- **Act:** Connect each.
- **Assert:** The first rejects with the refused command's name. The second logs one entry without the bytes, and its state is `connected`. The server records no refused write in either case.
- **Failure and recovery:** The published one then streams 71 bpm from the next good frame.
