# Show live metrics

## Overview

The run screen exists to be read in a glance from a metre away. It shows the few numbers that matter,
large, and says where each one comes from. Nothing entered, calculated, estimated or simulated is ever
shown as measured. The rest is one press away.

Local terms:

- **source word** — one of measured, calculated, estimated, entered or simulated, shown beside a value
- **metric set** — metrics a run shows without a press, which differ between a free run and a race
- **details** — panel with every other value

## Description

### Building blocks

- **`RunMetrics`** (`components`) — lays out the metric set for the run.
- **`MetricTile`** (`components`) — name, value, unit and `SourceLabel`. Digits have a fixed width, so a
  change moves nothing around them.
- **`RunDetails`** (`components`) — average pace, incline, course climb, band steps and calories, and in a
  race the calories and distance run.
- **`SourceDetails`** (`components`) — opens from a source word and names the device or formula.
- **`metricSet()`** (`domain`) — returns the metrics for a free run or a race.
- **`metricView()`** (`domain`) — turns a snapshot and the units into text. An unknown value is "—".
- **`units`** (`domain`) — exact conversions, formatting and the first choice of unit.
- **`SnapshotLimiter`** (`run`) — passes a snapshot to the screen at most twice a second. A press of a
  control passes at once.

| Run | Always visible |
| --- | --- |
| Free run | Speed, pace, distance, elapsed time, heart rate |
| Race | Place, gap to the nearest rival, pace, distance left, heart rate, and speed on its control |

Speed is shown once, inside the speed control. A race therefore shows five numbers besides it (U-10, L2-004).

### Sources

| Metric | Source word |
| --- | --- |
| Speed, incline | entered |
| Pace, distance, distance left | calculated |
| Calories | estimated |
| Heart rate, steps from a real device | measured |
| Calories counted by the band | estimated by the band |
| Anything from the simulated band | simulated |

A metric that used more than one source lists each in the order it was used, for example "measured, then
simulated". Place and gaps come from the race and carry "calculated".

### Interfaces and data

```ts
interface MetricView {
  name: MetricName; text: string; unit: string;
  sources: readonly MetricSource[]; explanation: string;
}
```

Stored values are always metric. `units` converts on the way to the screen: 1 mile is 1,609.344 m, 1 lb
0.45359237 kg and 1 inch 2.54 cm. `firstUnits(locale)` gives imperial for a region of `US` and metric
otherwise.

### Failure handling

- An unknown value reads "—", never 0.
- An unknown browser locale gives metric.
- A tile that fails to render is replaced by "—" and logged. The other tiles go on.

### Security and privacy

Heart rate and calories appear on the screen only. They are never put in the page title, an address or a
log.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-026`](../../../specs/L2.md#l2-026-live-metrics) | [`L1-007`](../../../specs/L1.md#l1-007-live-metrics-with-honest-sources) | **Live metrics.**<br>**AC1.** Given a free run, when the run screen shows, then speed, pace, distance, elapsed time and heart rate are visible without scrolling at every width from 320 CSS pixels. Calories are one press away.<br>**AC2.** Given a race, when the run screen shows, then its numbers are place, the gap to the nearest rival, pace, distance left and heart rate, with the speed on its own control. Elapsed time, calories, distance run and the rest are one press away.<br>**AC3.** Given a new band reading or speed, when it arrives, then the shown metric reflects it within 1 second, and each metric changes at most twice a second.<br>**AC4.** Given 10.0 km/h, when pace is shown, then it reads 6:00 per km or 9:39 per mile. At speed 0 it reads "—".<br>**AC5.** Given a constant 10.0 km/h for 6 minutes of running time, when distance is read, then it is 1.00 km within 0.1 %.<br>**AC6.** Given a value that is not known, when its metric shows, then it reads "—", never 0.<br>**AC7.** Given a run, when the runner opens details, then average pace, incline, elevation gained on the course, and the band's steps and calories, if known, are shown too. |
| [`L2-027`](../../../specs/L2.md#l2-027-the-source-of-every-metric) | [`L1-007`](../../../specs/L1.md#l1-007-live-metrics-with-honest-sources) | **The source of every metric.**<br>**AC1.** Given any metric on the run or results screen, when it shows, then its source is one of measured, calculated, estimated, entered or simulated, given to screen readers and one tap deeper. The word is visible on the screen only for simulated, estimated, signal lost and not connected.<br>**AC2.** Given each metric, when its source shows, then speed and incline read entered, pace and distance read calculated, calories read estimated, heart rate and steps from a real device read measured, and the band's own calories read estimated by the band.<br>**AC3.** Given a value that comes from the simulated band, when its source shows, then it reads simulated and never measured.<br>**AC4.** Given a source changes during a run, when results show, then the metric's label names every source used, for example "measured, then simulated".<br>**AC5.** Given a metric, when the runner selects it, then it says its source and which device or formula gave the value. |
| [`L2-028`](../../../specs/L2.md#l2-028-units) | [`L1-007`](../../../specs/L1.md#l1-007-live-metrics-with-honest-sources) | **Units.**<br>**AC1.** Given settings, when the runner chooses metric or imperial, then every distance, speed, pace, height, weight and elevation in the app uses it at once, including charts and results.<br>**AC2.** Given first use, when no unit is chosen, then imperial is preselected for a browser locale of the United States and metric otherwise.<br>**AC3.** Given values are stored, when the unit changes, then the stored values do not change. Switching there and back shows the same values as before.<br>**AC4.** Given a conversion, when it is made, then 1 mile is 1,609.344 m, 1 lb is 0.45359237 kg and 1 inch is 2.54 cm. |

## Diagrams

### System context

The runner reads live metrics in Telo Run. Telo Run reads heart rate and steps from the fitness
band.

![C4 system context for show live metrics](diagrams/c4-context.png)

### Containers

All metrics are worked out in the app. Settings supply the units.

![C4 container view for show live metrics](diagrams/c4-container.png)

### Components

Domain functions choose, convert and word the values. Components only draw them.

![C4 component view for show live metrics](diagrams/c4-component.png)

### Class structure

`MetricView` carries its sources, so a tile cannot show a value without them.

![Class diagram for show live metrics](diagrams/class-structure.png)

### Behaviour — a reading reaches the screen

Each new value shows within a second with its source (L2-026, L2-027).

![Sequence diagram: a reading reaches the screen](diagrams/sequence-update.png)
