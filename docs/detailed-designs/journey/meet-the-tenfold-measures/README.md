# Meet the tenfold measures

## Overview

The [design benchmark](../../../research/design-benchmark.md#tenfold-measures) turns "ten times better"
into seven measures against Zwift. This feature is the instrument that takes them on the published
build, and the design rules that make the targets reachable: one screen, one input, small files, one
press to run again, large figures and few numbers.

Local terms:

- **tenfold index** — geometric mean of the seven ratios, each capped at 20
- **first movement** — moment the runner's figure first advances on the course
- **key figures** — place, gap ahead, gap behind, pace and distance left

## Description

### Building blocks

- **`tenfold.check.mjs`** (`frontend/tools/checks/`) — runs the measures on the published build at 1194 by
  834 and prints each value, ratio and the index. It fails below 10, or when one ratio is below 4.
- **`tenfoldIndex()`** (`frontend/tools/checks/lib/`) — pure function over seven measured values and the
  benchmark's baselines.
- **`FirstMovement`** (`world`) — sets `data-moving="true"` on the course host after the first frame in
  which the figure's distance is above 0. The check waits for that attribute.
- **`RunNumbers`** (`e2e/components`) — counts the visible numbers on the run screen. It leaves out button
  labels, as the benchmark does, and counts "3 of 8" as one.
- **`docs/research/tenfold-review.md`** — holds the results of each release and the rubric scores of a
  reviewer who did not make the design.

### How the design reaches each target

| Measure | Target | Design |
| --- | --- | --- |
| Data before the first run | 39 MB | App shell 0.5 MB, first view of the course 8 MB, later sections on demand |
| Fields and decisions | 1 | Only the console speed. The race is ready chosen |
| Time to first value at 50 Mbps | 45 s | Course download starts when the speed control is first used, not at the countdown |
| Screens before the first run | 1 | Start opens the countdown from Home |
| Actions to run again | 1 | Start on Home repeats the last race |
| Height of key figures | 8 % of the viewport | Token `--figure-key: max(8vh / 0.72, …)`, where 0.72 is the digit height of the font |
| Numbers in a race | 8 | Place, two gaps, pace, distance left, speed, elapsed time and heart rate |

A race of more than one lap shows its lap as marks on the map, not as a ninth number
([show position and gaps](../../racing/show-position-and-gaps/README.md)).

### Failure handling

- A measure that cannot be taken fails the check and names the step reached. It never counts as met.
- One slow try does not decide the time measure: the median of 10 tries does. All ten are printed.
- A rubric line below 80 % of its points becomes a numbered issue, and the review is repeated.

### Security and privacy

The check runs against a local server with empty storage. It uploads nothing.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-004`](../../../specs/L2.md#l2-004-quicker-and-clearer-than-the-nearest-app) | [`L1-001`](../../../specs/L1.md) | **Quicker and clearer than the nearest app.** The [design benchmark](../../../research/design-benchmark.md#tenfold-measures) turns "ten times better" into seven measures against Zwift. They are taken on the production build with the simulated band at 1194 by 834. |

## Diagrams

### Containers

The check drives the published build in a real browser and writes its results beside the benchmark.
No other system takes part, so this view also serves as the system context.

![C4 container view for meet the tenfold measures](diagrams/c4-container.png)

### Components

One script takes every measure through the page objects and passes them to one pure function.

![C4 component view for meet the tenfold measures](diagrams/c4-component.png)

### Class structure

`tenfoldIndex()` takes a `TenfoldResult` and returns every ratio, so a report can name the weak one.

![Class diagram for meet the tenfold measures](diagrams/class-structure.png)

### Behaviour — the check takes the measures

Each measure comes from the published build. A miss names the measure and its ratio (L2-004).

![Sequence diagram: the check takes the measures](diagrams/sequence-measure.png)
