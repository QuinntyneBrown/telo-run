# Chart progress

## Overview

Progress shows how running changes over weeks and months, together with weight on the same time axis. Each
chart is also a sentence and a table, so nobody depends on seeing it.

Local terms:

- **range** — last 4 weeks, 3 months, year, or all time
- **bucket** — day, week or month that one bar or point stands for

## Description

### Building blocks

- **`ProgressPage`** (`run`, route `/progress`) — range, five running charts, the weight chart and a combined
  view.
- **`progressSeries()`** (`domain`) — turns summaries into buckets with sums and true averages.
- **`chartSentence()`** (`domain`) — one sentence that sums a chart up.
- **`ChartCard`** (`components`) — title, sentence, chart, and "Show as table".
- **`LineChart`** and **`BarChart`** (`components`) — SVG with a shape for each series and direct labels. One
  point can be reached by arrow keys, and its date and value are announced.
- **`axisTicks()`** (`domain`) — few, round ticks that do not overlap at the width given.

### Rules

| Metric | In a bucket |
| --- | --- |
| Distance, time, calories | Sum |
| Pace | Total time ÷ total distance |
| Heart rate | Average by time, over runs that have one |

Buckets are days for 4 weeks, weeks for 3 months and a year, and months for all time above a year. Weeks begin
as the browser's locale says. A bucket without a value is a gap. It is never 0.

Pace is drawn with faster at the top, and its axis says "Faster" there. When real heart rate exists, simulated
values are left out unless "Include simulated" is on. When only simulated values exist they show, labelled
"Simulated".

The combined view puts one running metric and weight above one another on a shared time axis, each with its
own scale and label. Two scales are never put on one plot.

### Interfaces and data

```ts
interface Series { name: string; unit: string; marker: 'circle' | 'square' | 'triangle';
                   points: readonly { bucket: Bucket; value: number | null; simulated: boolean }[]; }
progressSeries(runs: readonly RunSummary[], range: Range, metric: Metric, today: LocalDate): Series;
```

### Failure handling

- No data in a range says so and offers "All time".
- A chart that cannot be drawn leaves the sentence and the table, which do not depend on it.
- A run with a missing metric leaves a gap in that chart only.

### Security and privacy

Charts are drawn by the app itself. No chart service or outside font is used.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-079`](../../../specs/L2.md#l2-079-performance-over-time) | [`L1-019`](../../../specs/L1.md#l1-019-running-performance-over-time) | **Performance over time.**<br>**AC1.** Given stored runs, when progress opens, then charts show distance, time, average pace, calories and average heart rate over the last 4 weeks, 3 months, year or all time.<br>**AC2.** Given a week or month with several runs, when totals are drawn, then distance, time and calories are sums, and pace is total time divided by total distance, not an average of averages.<br>**AC3.** Given runs of 5 km in 30:00 and 10 km in 50:00 in one week, when the week shows, then it reads 15.0 km, 1:20:00 and 5:20 per km.<br>**AC4.** Given weight and performance, when progress opens, then both show together on the same time axis, each with its own labelled scale.<br>**AC5.** Given a metric was missing in a run, when it is drawn, then there is a gap, never a zero.<br>**AC6.** Given runs with simulated heart rate, when real heart rate exists, then simulated values are left out of heart rate charts unless the runner includes them. With only simulated values they are shown, labelled.<br>**AC7.** Given a pace chart, when it is drawn, then faster is higher and the axis says so. |
| [`L2-081`](../../../specs/L2.md#l2-081-charts-everyone-can-read) | [`L1-019`](../../../specs/L1.md#l1-019-running-performance-over-time) | **Charts everyone can read.**<br>**AC1.** Given any chart, when it shows, then its data is also available as a table in one press, and a sentence sums it up.<br>**AC2.** Given any chart, when it is read by keyboard, then each point's date and value can be reached and is announced.<br>**AC3.** Given lines or bars that differ in meaning, when they are drawn, then shape, pattern or direct labels tell them apart as well as colour.<br>**AC4.** Given a width of 320 CSS pixels, when charts show, then labels do not overlap and the page does not scroll sideways. |

## Diagrams

### Containers

Summaries on the device become series, sentences and tables. No other system takes part, so this
view also serves as the system context.

![C4 container view for chart progress](diagrams/c4-container.png)

### Components

One series feeds the sentence, the chart and the table.

![C4 component view for chart progress](diagrams/c4-component.png)

### Class structure

A point's value may be null. That is how a gap is told from zero.

![Class diagram for chart progress](diagrams/class-structure.png)

### Behaviour — progress opens and a range changes

Pace is total time over total distance. Gaps stay gaps (L2-079).

![Sequence diagram: progress opens and a range changes](diagrams/sequence-open.png)
