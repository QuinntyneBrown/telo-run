# Review run history

## Overview

Every finished run is kept until the runner deletes it. History lists them, newest first, and opens each
one in full. Best efforts and race results pick out what was fastest and how races ended.

Local terms:

- **summary** — small record of a run, enough for a row in the list
- **best effort** — fastest continuous stretch of a distance anywhere in a run

## Description

### Building blocks

- **`HistoryPage`** (`run`, route `/history`) — list, best efforts and race results under three headings.
- **`HistoryList`** (`components`) — draws only the rows in view, plus ten. 1,000 rows cost the same as 30.
- **`HistoryStore`** (`run`) — loads summaries, then works out the rest when the page is idle.
- **`bestStretch()`** (`domain`) — one pass over the points with two markers. It reads between points, so the
  result is exact to well below 1 second.
- **`bestEfforts()`** (`domain`) — best over all runs for 1 km, 1 mile, 5 km, 10 km and half marathon, and
  the longest run. Each run's own bests are stored in its summary, so points are not read again.
- **`RunRepository.remove()`** and **`restore()`** — a deleted run is held in memory for 8 seconds.

### Interfaces and data

```ts
interface RunSummary {
  id: RunId; date: string; type: 'free' | 'race' | 'unfinishedRace';
  distanceM: number; runningMs: number; place: number | null; fieldSize: number | null;
  level: LevelName | null; bests: Partial<Record<BestDistance, number>>; simulatedHeartRate: boolean;
}
bestStretch(points: RunPoints, distanceM: number): { ms: number; fromMs: number } | null;
```

A correction of the distance works the bests out again for that run (L2-012). Each best effort says "Distance
calculated from the speed you set".

### Failure handling

- A damaged summary is left out of the list, and one line says how many could not be read.
- A run whose points are damaged keeps its row and opens with what is there.
- A failed deletion puts the row back and says so. Undo after a failed restore keeps the run in memory and
  offers "Try again".

### Security and privacy

History is read from the device. Names of ghosts and runners in old results are shown as plain text.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-078`](../../../specs/L2.md#l2-078-run-history) | [`L1-019`](../../../specs/L1.md#l1-019-running-performance-over-time) | **Run history.**<br>**AC1.** Given finished runs, when history opens, then each shows date, type, distance, time, average pace, and place if it was a race, newest first.<br>**AC2.** Given a run in the history, when it is opened, then its full results show, as in L2-048, with speed and heart rate over the run.<br>**AC3.** Given a run, when the runner deletes it, then charts, best efforts and ghosts follow, and undo is offered for 8 seconds.<br>**AC4.** Given 1,000 stored runs, when history opens, then the first screen shows within 1 second.<br>**AC5.** Given no runs, when history opens, then it says so and offers to start one. |
| [`L2-080`](../../../specs/L2.md#l2-080-best-efforts-and-race-results) | [`L1-019`](../../../specs/L1.md#l1-019-running-performance-over-time) | **Best efforts and race results.**<br>**AC1.** Given stored runs, when best efforts show, then they give the fastest 1 km, 1 mile, 5 km, 10 km and half marathon, and the longest run, each with its date.<br>**AC2.** Given a longer run, when a best effort is worked out, then it is the fastest continuous stretch of that distance anywhere in the run, in running time, within 1 second.<br>**AC3.** Given best efforts, when they show, then each says that its distance is calculated from the speed the runner set.<br>**AC4.** Given finished races, when race results show, then they list distance, level, place, field size and time, and can be opened. |

## Diagrams

### Containers

Summaries load first, so a long history opens at once. No other system takes part, so this view also
serves as the system context.

![C4 container view for review run history](diagrams/c4-container.png)

### Components

The list needs only summaries. Points are read when one run is opened.

![C4 component view for review run history](diagrams/c4-component.png)

### Class structure

A summary carries its own bests. Only a new or corrected run reads points.

![Class diagram for review run history](diagrams/class-structure.png)

### Behaviour — a run is deleted and brought back

Charts, bests and ghosts follow each step (L2-078 AC3).

![Sequence diagram: a run is deleted and brought back](diagrams/sequence-delete.png)
