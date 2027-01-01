# Acceptance tests: show live metrics

Each scenario shall fail for the expected reason before the code of
[show live metrics](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** no tile named "Pace" is on the run screen.

## Test data and page objects

`RunPage`, `MetricTile`, `SourceDetails`, `ResultsPage` and `SettingsPage`. Data: `aProfile()`, a free run
and a race with seed 42.

## [L2-026](../../../specs/L2.md#l2-026-live-metrics): Live metrics

### L2-026 AC1

> Given a free run, when the run screen shows, then speed, pace, distance, elapsed time and heart rate are visible without scrolling at every width from 320 CSS pixels. Calories are one press away.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "a free run shows six metrics at any width"
- **Arrange:** A free run with the simulated band.
- **Act:** Set the width to 320, 375, 576, 768 and 1194.
- **Assert:** Speed, pace, distance, elapsed time and heart rate are inside the viewport without scrolling. Calories show after one press.

### L2-026 AC2

> Given a race, when the run screen shows, then its numbers are place, the gap to the nearest rival, pace, distance left and heart rate, with the speed on its own control. Elapsed time, calories, distance run and the rest are one press away.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "a race shows its eight and hides the rest"
- **Arrange:** A 5 km race.
- **Act:** Read the screen, then press "Details".
- **Assert:** Place, one gap, pace, distance left and heart rate show, with speed on its control. Elapsed time, calories and distance run show only after the press.
- **Failure and recovery:** Escape closes the panel, and the eight remain.

### L2-026 AC3

> Given a new band reading or speed, when it arrives, then the shown metric reflects it within 1 second, and each metric changes at most twice a second.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`; Unit test — `frontend/projects/run/src/run/snapshot-limiter.spec.ts`
- **Test:** "values are prompt but not nervous"
- **Arrange:** A run at 10 km/h.
- **Act:** Set 12.0, then send four readings in one second.
- **Assert:** Pace reads 5:00 within 1 second. The heart rate text changes at most twice in the second.

### L2-026 AC4

> Given 10.0 km/h, when pace is shown, then it reads 6:00 per km or 9:39 per mile. At speed 0 it reads "—".

- **Proof:** Unit test — `frontend/projects/domain/src/metrics/units.spec.ts`; Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "pace reads 6:00 and 9:39"
- **Arrange:** 10.0 km/h and 0.
- **Act:** Format in both units.
- **Assert:** "6:00" per km, "9:39" per mile and "—" at 0.

### L2-026 AC5

> Given a constant 10.0 km/h for 6 minutes of running time, when distance is read, then it is 1.00 km within 0.1 %.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "six minutes at 10 km/h is one kilometre"
- **Arrange:** 10.0 km/h with a pause in the middle.
- **Act:** Advance 6 minutes of running time.
- **Assert:** Distance is 1,000 m within 1 m.

### L2-026 AC6

> Given a value that is not known, when its metric shows, then it reads "—", never 0.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "unknown is a dash"
- **Arrange:** No band and no weight.
- **Act:** Start a run.
- **Assert:** Heart rate and calories read "—", and neither reads "0".
- **Failure and recovery:** Connecting the band shows a number.

### L2-026 AC7

> Given a run, when the runner opens details, then average pace, incline, elevation gained on the course, and the band's steps and calories, if known, are shown too.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "details show the rest"
- **Arrange:** A run with the simulated band on a climbing test course.
- **Act:** Press "Details".
- **Assert:** Average pace, incline, climb on the course, band steps and band calories show with their sources.

## [L2-027](../../../specs/L2.md#l2-027-the-source-of-every-metric): The source of every metric

### L2-027 AC1

> Given any metric on the run or results screen, when it shows, then its source is one of measured, calculated, estimated, entered or simulated, given to screen readers and one tap deeper. The word is visible on the screen only for simulated, estimated, signal lost and not connected.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "only a doubtful number shows its source"
- **Arrange:** A race and its results, at 320 and 1194.
- **Act:** Read each `MetricTile`.
- **Assert:** Each has one of the words for screen readers. Only simulated, estimated, signal lost and not connected are visible text.

### L2-027 AC2

> Given each metric, when its source shows, then speed and incline read entered, pace and distance read calculated, calories read estimated, heart rate and steps from a real device read measured, and the band's own calories read estimated by the band.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`; Unit test — `frontend/projects/domain/src/metrics/metric-view.spec.ts`
- **Test:** "each metric has the right word"
- **Arrange:** `FakeBluetooth` band sending heart rate and totals.
- **Act:** Read the run screen and details.
- **Assert:** Speed and incline read entered, pace and distance calculated, calories estimated, heart rate and steps measured, and band calories "estimated by the band".

### L2-027 AC3

> Given a value that comes from the simulated band, when its source shows, then it reads simulated and never measured.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "simulated never reads measured"
- **Arrange:** The simulated band.
- **Act:** Read the run screen, details and results.
- **Assert:** Heart rate, steps and band calories read simulated. "measured" is absent.

### L2-027 AC4

> Given a source changes during a run, when results show, then the metric's label names every source used, for example "measured, then simulated".

- **Proof:** Unit test — `frontend/projects/domain/src/metrics/metric-view.spec.ts`; Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "a change of source is kept"
- **Arrange:** A run with a real band stand-in, then the simulated band.
- **Act:** End the run.
- **Assert:** Heart rate in the results reads "measured, then simulated".

### L2-027 AC5

> Given a metric, when the runner selects it, then it says its source and which device or formula gave the value.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "a metric explains itself"
- **Arrange:** A run with weight and the simulated band.
- **Act:** Press calories, then heart rate.
- **Assert:** The source, then "ACSM running equation" and "Simulated band" show.
- **Failure and recovery:** Escape closes the text and returns focus to the metric.

## [L2-028](../../../specs/L2.md#l2-028-units): Units

### L2-028 AC1

> Given settings, when the runner chooses metric or imperial, then every distance, speed, pace, height, weight and elevation in the app uses it at once, including charts and results.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "a change of unit applies everywhere at once"
- **Arrange:** A profile, weights and runs.
- **Act:** Choose imperial in settings, then visit each screen with values.
- **Assert:** Distances, speeds, paces, height, weight, elevation, charts and results use miles, mph, feet and pounds.

### L2-028 AC2

> Given first use, when no unit is chosen, then imperial is preselected for a browser locale of the United States and metric otherwise.

- **Proof:** Unit test — `frontend/projects/domain/src/metrics/units.spec.ts`; Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "the first unit follows the region"
- **Arrange:** Locales `en-US`, `en-CA`, `fr-FR` and an empty one.
- **Act:** `firstUnits()` for each, and Home in `en-US`.
- **Assert:** Imperial for `en-US` and metric for the rest. Home shows mph.

### L2-028 AC3

> Given values are stored, when the unit changes, then the stored values do not change. Switching there and back shows the same values as before.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "switching back shows the same values"
- **Arrange:** Weight 70.3 kg and a 5.00 km run.
- **Act:** Switch to imperial and back.
- **Assert:** The same text shows as before, and the stored record is unchanged.

### L2-028 AC4

> Given a conversion, when it is made, then 1 mile is 1,609.344 m, 1 lb is 0.45359237 kg and 1 inch is 2.54 cm.

- **Proof:** Unit test — `frontend/projects/domain/src/metrics/units.spec.ts`
- **Test:** "conversions are exact"
- **Arrange:** 1 mile, 1 lb and 1 inch.
- **Act:** Convert each.
- **Assert:** 1,609.344 m, 0.45359237 kg and 2.54 cm.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | An unknown value reads "—", never 0. | [L2-026 AC6](#l2-026-ac6) |
| F2 | An unknown browser locale gives metric. | [L2-028 AC2](#l2-028-ac2) |
| F3 | A tile that fails to render is replaced by "—" and logged. The other tiles go on. | [F3](#f3) |

### F3

> A tile that fails to render is replaced by "—" and logged. The other tiles go on.

- **Traces to:** [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run)
- **Proof:** Playwright — `frontend/e2e/specs/metrics/show-live-metrics.spec.ts`
- **Test:** "one broken tile leaves the others"
- **Arrange:** A free run with the simulated band, and `faults.raise('heartRateTile')` at 1 minute.
- **Act:** Run the clock 10 seconds more, then open the log after the run.
- **Assert:** The heart rate tile reads "—". Speed, pace, distance, time and calories go on changing, and "Pause run" works. The log has one entry for the tile.
- **Failure and recovery:** After `faults.clear()`, a new run shows heart rate again.
