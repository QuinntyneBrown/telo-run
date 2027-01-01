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
  the place of a gap tile, so a race never shows more than five numbers.
- **`StartGrid`** (`domain`) — the moving start: lanes at least 1.2 m apart, and how far behind the line each
  runner is at each moment of the countdown, so that all cross it together at zero.
- **`FinishResult`** (`components`) — turns the run screen into the result: finish line, place, time, race this
  run, and a way to the full results. It stays until the runner leaves.
- **`finishTime()`** (`domain`) — finds the moment the distance was reached, between two ticks.
- **`ChaseCamera`** (`world`) — receives `start`, `finalStretch` and `finish` to compose a view
  ([move the camera](../../course/move-the-camera/README.md)).

### Moments

| Moment | When | Shown | Rank |
| --- | --- | --- | --- |
| Finish | The race distance is reached | Until the runner leaves | 1 |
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
time from their plan, labelled "projected". The run screen becomes the result at once, with "Slow the belt
at the console". Race this run starts a ghost race in one press, and the full results are one press away.

### Failure handling

- A lost scene drops the composed views. Messages and times go on.
- A hidden tab that wakes after more than one event shows only the newest of the highest rank.
- If the full results cannot open, the finish stays and the press can be tried again.

### Security and privacy

Messages hold an invented name or the date of a run, as plain text.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-045`](../../../specs/L2.md#l2-045-moments-of-tension) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Moments of tension.**<br>**AC1.** Given a race, when the runner passes or is passed, then a short message names who, for 3 seconds.<br>**AC2.** Given a race of 1 km or more, when the last 400 m begin, then the screen marks the final stretch, and shows the time gap to the next place.<br>**AC3.** Given a runner within 3 seconds ahead or behind, when it stays so for 10 seconds, then the closest rival is highlighted.<br>**AC4.** Given each kilometre or mile, when it is completed, then its split time shows for 5 seconds with the difference from the previous one.<br>**AC5.** Given several messages at once, when they show, then only one is visible at a time, none covers pause, place, speed or distance, at least 5 seconds pass between messages except for the start and the finish, and one that holds a number takes the place of a gap so that the limit of L2-004 holds.<br>**AC6.** Given any message, when it is worded, then it encourages, never mocks, and never tells the runner to exceed their limits. |
| [`L2-046`](../../../specs/L2.md#l2-046-race-start) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Race start.**<br>**AC1.** Given a race, when the countdown shows, then the runner and the field are already running towards the start line, and all of them cross it together when the countdown reaches zero. Time, distance and calories count from zero.<br>**AC2.** Given the start, when the first 5 seconds pass, then no two runners in the scene occupy the same space. |
| [`L2-047`](../../../specs/L2.md#l2-047-race-finish) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Race finish.**<br>**AC1.** Given the runner reaches the race distance, when the finish is recorded, then the time is interpolated between readings to 0.1 second, and the run screen itself becomes the result: it shows the finish line, place and time at once and stays until the runner leaves it.<br>**AC2.** Given the finish, when it shows, then a line reminds the runner to slow the belt at the console, race this run is the main action, and the full results are one press away.<br>**AC3.** Given the finish, when distance continues, then nothing after the finish is added to the race's time, distance or calories.<br>**AC4.** Given runners still on the course, when results show, then their times are worked out from their pacing plans and labelled projected. |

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

The finish time is found between ticks. The run screen then becomes the result (L2-045, L2-047).

![Sequence diagram: the last stretch and the finish](diagrams/sequence-finish.png)
