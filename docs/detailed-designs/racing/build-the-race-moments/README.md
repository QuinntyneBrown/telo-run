# Build the race moments

## Overview

A race needs a shape: a start line, a rival closing in, a last stretch and a finish. This feature turns
events of the run into short messages and composed views, one at a time, so the race feels alive and the
screen stays calm.

Local terms:

- **moment** — event worth a short message, such as a pass, a split or the final stretch
- **final stretch** — last 400 m of a race of at least 1 km
- **projected time** — finish time of a runner still on the course, read from the pace plan

## Description

### Building blocks

- **`raceEvents()`** (`domain`) — compares two settled standings and the distance, and returns events:
  `passed`, `passedBy`, `finalStretch`, `closeRival`, `split` and `finished`.
- **`MomentQueue`** (`domain`) — decides which message shows now, for how long, and what is dropped.
- **`MomentBanner`** (`components`) — shows one message in a fixed place. A message with a number takes
  the place of a gap tile, so a race never shows more than eight numbers.
- **`StartGrid`** (`domain`) — start positions behind the line, at least 1.2 m apart, and side lanes that
  keep figures apart.
- **`FinishBanner`** (`components`) — finish line, time and place for 5 seconds.
- **`finishTime()`** (`domain`) — finds the moment the distance was reached, between two ticks.
- **`ChaseCamera`** (`world`) — receives `start`, `finalStretch` and `finish` to compose a view
  ([move the camera](../../course/move-the-camera/README.md)).

### Moments

| Moment | When | Shown | Rank |
| --- | --- | --- | --- |
| Finish | The race distance is reached | 5 s | 1 |
| Final stretch | 400 m left in a race of 1 km or more | 5 s, then a mark | 2 |
| Pass | The settled order changes with a neighbour | 3 s | 3 |
| Split | Each kilometre or mile | 5 s | 4 |
| Close rival | Within 3 s for 10 s | Highlight, no message | — |

At least 5 seconds pass between two messages, apart from the start and the finish. When two wait, the
higher rank shows. A pass older than 5 seconds is dropped, because it is no longer news. A split waits up
to 15 seconds.

Messages come from `momentText`, one constant file. They name the rival and encourage: "You passed Amara".
None gives a speed to reach (L2-016).

### The finish

The engine finds the finish inside a tick: the hand-set speed is constant between changes, so the time is
exact and is shown to 0.1 second. Nothing after it counts. Runners still on the course get a projected
time from their plan, labelled "projected". After the banner the results open, with "Slow the belt at the
console" above them.

### Failure handling

- A lost scene drops the composed views. Messages and times go on.
- A hidden tab that wakes after more than one event shows only the newest of the highest rank.
- If results cannot open, the banner stays with "Open results".

### Security and privacy

Messages hold an invented name or the date of a run, as plain text.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-045`](../../../specs/L2.md#l2-045-moments-of-tension) | [`L1-012`](../../../specs/L1.md) | **Moments of tension.** |
| [`L2-046`](../../../specs/L2.md#l2-046-race-start) | [`L1-012`](../../../specs/L1.md) | **Race start.** |
| [`L2-047`](../../../specs/L2.md#l2-047-race-finish) | [`L1-012`](../../../specs/L1.md) | **Race finish.** |

## Diagrams

### Containers

Events come from the engine. The app words them and the world module composes views. No other system
takes part, so this view also serves as the system context.

![C4 container view for build the race moments](diagrams/c4-container.png)

### Components

One queue stands between the events and the screen.

![C4 component view for build the race moments](diagrams/c4-component.png)

### Class structure

The queue is given the time, so its rules are tested without waiting.

![Class diagram for build the race moments](diagrams/class-structure.png)

### Behaviour — the last stretch and the finish

The finish time is found between ticks. Results follow the banner (L2-045, L2-047).

![Sequence diagram: the last stretch and the finish](diagrams/sequence-finish.png)
