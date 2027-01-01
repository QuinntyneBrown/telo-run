# Acceptance tests: simulate a band

Each scenario shall fail for the expected reason before the code of
[simulate a band](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/band` has no "Use the simulated band" action.

## Test data and page objects

`BandPage`, `RunPage`, `ResultsPage`, `HistoryPage`, `ProgressPage` and the `band` fixture.

## [L2-024](../../../specs/L2.md#l2-024-simulated-band): Simulated band

### L2-024 AC1

> Given the simulated band, when the runner connects it, then it goes through the same steps as a real band and streams heart rate, steps and calories once a second.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`
- **Test:** "it connects like a real band and streams"
- **Arrange:** `aProfile()`.
- **Act:** Press "Use the simulated band", start a run and run the clock 5 seconds.
- **Assert:** The state reads "Connecting", then "Connected". Heart rate shows, and details show band steps and calories.

### L2-024 AC2

> Given a runner at rest and then 3 minutes at 10 km/h, when heart rate is read, then it rises smoothly by at most 3 bpm a second from 55 to 80 bpm to between 120 and 170 bpm.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/simulated-band.spec.ts`
- **Test:** "heart rate rises smoothly to a believable value"
- **Arrange:** `ManualClock`, effort 0 for 60 seconds, then 10 km/h for 180 seconds.
- **Act:** Read each second.
- **Assert:** The start is within 55 to 80 bpm, no step is above 3 bpm, and the end is within 120 to 170 bpm.

### L2-024 AC3

> Given the runner stops after that, when 2 minutes pass, then heart rate has fallen by at least 15 bpm.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/bluetooth/simulated-band.spec.ts`
- **Test:** "heart rate falls after a stop"
- **Arrange:** The state above.
- **Act:** Set the speed to 0 and advance 120 seconds.
- **Assert:** Heart rate is at least 15 bpm lower.

### L2-024 AC4

> Given a faster speed or a steeper incline held for 3 minutes, when heart rate is compared, then the harder effort has the higher heart rate.

- **Proof:** Unit test — `frontend/projects/domain/src/simulated-band/heart-rate-model.spec.ts`
- **Test:** "harder effort reads higher"
- **Arrange:** Speeds 5, 8, 10, 12, 16 and 25 km/h, each at 0, 5 and 15 %.
- **Act:** Hold each for 180 seconds.
- **Assert:** Heart rate is strictly higher for each faster speed at one incline and each steeper incline at one speed. None is above 195 bpm.

### L2-024 AC5

> Given its test controls, when they are used, then it is able to drop out, reconnect, lose skin contact and start at a chosen battery level that falls with time.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/simulated-band.spec.ts`
- **Test:** "it fails in the ways a band fails"
- **Arrange:** A run with the band connected.
- **Act:** `band.dropOut()`, `band.reconnect()`, `band.loseContact()`, then `band.battery(12)`.
- **Assert:** The screen reads "Reconnecting", then a value, then "No skin contact", then "The band's battery is low".
- **Failure and recovery:** Regained contact shows a value within 1 second. In the unit test the level falls by 1 % in 10 minutes.

### L2-024 AC6

> Given steps and calories, when they are read during a run, then neither ever decreases, and steps rise by 140 to 200 a minute while running.

- **Proof:** Unit test — `frontend/projects/domain/src/simulated-band/step-model.spec.ts`
- **Test:** "totals never fall"
- **Arrange:** 10 minutes at 8 to 16 km/h, with one drop and reconnection.
- **Act:** Read each second.
- **Assert:** Neither total ever decreases, and steps rise by 140 to 200 in each full minute.

## [L2-025](../../../specs/L2.md#l2-025-simulated-data-is-labelled): Simulated data is labelled

### L2-025 AC1

> Given the simulated band in use, when the band, run, results, history or progress screens show its values, then each is labelled "Simulated" in text.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`
- **Test:** "the label follows the value everywhere"
- **Arrange:** A finished run with the simulated band.
- **Act:** Visit `/band`, `/run`, `/results/:runId`, `/history` and `/progress`.
- **Assert:** On each screen the text "Simulated" is visible beside each band value.

### L2-025 AC2

> Given a run with the simulated band, when it is stored, then its heart rate, steps and band calories are marked as simulated for good, in the export too. Its speed, distance and time keep the source entered.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`
- **Test:** "the mark is stored for good"
- **Arrange:** The run above.
- **Act:** Reload, export, and read the file.
- **Assert:** Heart rate, steps and band calories are marked `simulated`. Speed reads `entered` and distance `calculated` from it.

### L2-025 AC3

> Given a run that used both the simulated and the real band, when it is stored, then each reading keeps its own mark.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`
- **Test:** "two bands in one run keep their own marks"
- **Arrange:** `FakeBluetooth` band and the simulated band.
- **Act:** Run 1 minute with each.
- **Assert:** The results read "measured, then simulated". The exported points change mark at the change of band.
- **Failure and recovery:** Dropping the first band during the change loses no point.

### L2-025 AC4

> Given the published app, when the band screen shows, then the simulated band is offered apart from the real one, under a heading that says it is for trying the app, and is never chosen without the runner's action.

- **Proof:** Playwright — `frontend/e2e/specs/band/simulate-a-band.spec.ts`
- **Test:** "the simulated band is never the default"
- **Arrange:** Published build, empty storage.
- **Act:** Open `/band` and Home.
- **Assert:** The simulated band sits under "Try the app without a band", after the real one. No band connects without a press.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A dropped simulated band goes through the same reconnector as a real one | [L2-019 AC1](../read-the-fitpro-band/acceptance-tests.md#l2-019-ac1), [L2-024 AC5](#l2-024-ac5) |
| F2 | Lost contact stops the values and keeps the connection. | [L2-024 AC5](#l2-024-ac5) |
| F3 | Steps and calories never fall after a reconnection. | [L2-024 AC6](#l2-024-ac6) |
