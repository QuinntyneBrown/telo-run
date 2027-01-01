# Meet the tenfold measures

## Overview

The [design benchmark](../../../research/design-benchmark.md#tenfold-measures) turns "ten times better"
into seven measures against Zwift. This feature is the instrument that takes them on the published
build, and the design rules that make the targets reachable: one screen, one input, small files, one
press to run again, large figures and few numbers.

Local terms:

- **tenfold index** — geometric mean of the seven ratios, each capped at 20
- **first movement** — moment the runner's figure first advances on the course
- **key figures** — place, gap to the nearest rival, pace and distance left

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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-004`](../../../specs/L2.md#l2-004-quicker-and-clearer-than-the-nearest-app) | [`L1-001`](../../../specs/L1.md#l1-001-a-complete-run-from-start-to-finish) | **Quicker and clearer than the nearest app.** The [design benchmark](../../../research/design-benchmark.md#tenfold-measures) turns "ten times better" into seven measures against Zwift. They are taken on the production build with the simulated band at 1194 by 834.<br>**AC1.** Given an empty cache, when a new runner starts a run, then at most 39 MB has been transferred when the runner's figure first moves.<br>**AC2.** Given an empty profile, when a new runner starts a run, then one input, the console speed, and one screen come before it.<br>**AC3.** Given a 50 Mbps network, when a new runner opens the app and starts at once, then the figure moves within 45 seconds of opening, countdown included, as the median of 10 tries.<br>**AC4.** Given one stored run, when the runner opens the app, then one press begins the countdown.<br>**AC5.** Given a race, when the digits of place, gap, pace and distance left are measured, then each is at least 8 % of the viewport's height.<br>**AC6.** Given a race of 5 km, when the numbers on the run screen are counted at the start, middle and finish, then there are at most 5, not counting labels on controls.<br>**AC7.** Given the seven results, when the index is worked out as the benchmark defines it, then it is at least 10 and no single ratio is below 4.<br>**AC8.** Given a design review, when a reviewer who did not make the design scores the app with the benchmark's rubric, then it has at least 90 of 100 and no line below 80 % of its points. |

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
