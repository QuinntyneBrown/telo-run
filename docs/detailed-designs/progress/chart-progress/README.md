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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-079`](../../../specs/L2.md#l2-079-performance-over-time) | [`L1-019`](../../../specs/L1.md) | **Performance over time.** |
| [`L2-081`](../../../specs/L2.md#l2-081-charts-everyone-can-read) | [`L1-019`](../../../specs/L1.md) | **Charts everyone can read.** |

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
