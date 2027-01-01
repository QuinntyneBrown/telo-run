# Race a ghost

## Overview

A ghost is one of the runner's own past runs, run again beside them at its recorded pace. It speeds
up where they sped up and fades where they faded. To make that possible, every run is recorded second by
second.

Local terms:

- **run point** — state of a run at one second of running time
- **ghost** — replay of a stored run
- **suitable run** — stored run that covered at least the race distance

## Description

### Building blocks

- **`RunRecorder`** (`domain`) — adds one point for each whole second of running time, and a last point
  that equals the total time and distance exactly.
- **`runPointsCodec`** (`domain`) — packs points into 16 bytes each and checks them on the way back.
- **`GhostPicker`** (`components`) — list in race setup with date, distance, time and pace, up to 3
  chosen, and the reason beside each run that cannot be chosen.
- **`suitableGhosts()`** (`domain`) — sorts stored runs and marks the best at the race distance.
- **`GhostPlan`** (`domain`) — has the same `distanceAt()` and `timeAt()` as a pace plan, over a corrected
  run's points. The engine treats a ghost and a simulated runner alike.
- **`GhostFigure`** (`world`) — translucent runner with a label giving its date.

### Interfaces and data

| Bytes | Field | Unit |
| --- | --- | --- |
| 0 to 3 | Elapsed running time | ms |
| 4 to 7 | Distance | mm |
| 8 to 9 | Speed | 0.01 km/h |
| 10 | Incline | 0.5 % |
| 11 | Heart rate, 0 when unknown | bpm |
| 12 | Heart rate source: 0 none, 1 measured, 2 simulated | |
| 13 to 15 | Reserved, 0 | |

A header names the version, the count, and the sources that never change within a run: time calculated,
distance calculated, speed and incline entered. Two hours take 115,200 bytes.

`distanceAt(t)` reads between two points by a straight line. Paused time is in no point, so a replay
leaves it out. A ghost of a corrected run uses the corrected distances (L2-012).

### Failure handling

- **Damaged points.** The codec finds a wrong count, falling distance or a value out of range. The picker
  says "This run cannot be raced", and the run stays in the history.
- **A ghost that ends early** in a free run is shown as ended, and leaves the course.
- **No suitable run.** The picker says how to get one, and Start stays on.

### Security and privacy

A ghost is the runner's own data and stays on the device. Points from an imported file pass the same
checks before they are stored (L2-084).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-040`](../../../specs/L2.md#l2-040-recording-a-run-to-race-later) | [`L1-011`](../../../specs/L1.md#l1-011-racing-previous-runs) | **Recording a run to race later.**<br>**AC1.** Given a run, when it is recorded, then a point is stored for each second of running time with elapsed time, distance, speed, incline and heart rate, each with its source.<br>**AC2.** Given a recorded run, when it is stored, then its distances never decrease and the last point matches the stored total distance and time exactly.<br>**AC3.** Given a run of 2 hours, when it is stored, then its points take at most 1 MB on the device. |
| [`L2-041`](../../../specs/L2.md#l2-041-choosing-ghosts) | [`L1-011`](../../../specs/L1.md#l1-011-racing-previous-runs) | **Choosing ghosts.**<br>**AC1.** Given stored runs, when the runner opens ghosts in race setup, then up to 3 are chosen from a list that shows date, distance, time and pace.<br>**AC2.** Given a race distance, when the list shows, then only runs that covered at least that distance can be chosen, the best at that distance is marked, and the rest say why they cannot.<br>**AC3.** Given a free run, when the list shows, then every kept run can be chosen.<br>**AC4.** Given no suitable run, when ghosts show, then the app says so and how to get one, and the race can go ahead without.<br>**AC5.** Given results or a run in the history, when the runner presses race it, then the countdown begins with it as a ghost over the same distance. Race setup can also choose it as a ghost. |
| [`L2-042`](../../../specs/L2.md#l2-042-replaying-the-recorded-pace) | [`L1-011`](../../../specs/L1.md#l1-011-racing-previous-runs) | **Replaying the recorded pace.**<br>**AC1.** Given a ghost, when a race has run for t seconds, then the ghost's distance is the recorded distance at t, read between points by straight line, within 1 m.<br>**AC2.** Given a ghost whose recorded pace changed, when it is replayed, then it speeds up and slows down at the same times. It is never drawn at the average pace.<br>**AC3.** Given a recording with pauses, when it is replayed, then the paused time is left out.<br>**AC4.** Given a ghost reaches the race distance or the end of its recording, when the race continues, then it is shown as finished or ended and leaves the course.<br>**AC5.** Given a ghost in the scene, when it is drawn, then it is a translucent runner with a label giving its date, distinct from the field without relying on colour alone.<br>**AC6.** Given a damaged recording, when it is chosen, then the app says the run cannot be raced, the rest of the race works, and the run is not deleted. |

## Diagrams

### Containers

Points are written once at the end of a run and read when that run becomes a ghost. No other system
takes part, so this view also serves as the system context.

![C4 container view for race a ghost](diagrams/c4-container.png)

### Components

A ghost plan and a pace plan look the same to the engine.

![C4 component view for race a ghost](diagrams/c4-component.png)

### Class structure

`GhostPlan` and `PacePlan` share one interface.

![Class diagram for race a ghost](diagrams/class-structure.png)

### Behaviour — a stored run is raced as a ghost

The ghost's distance at each second is the recorded one (L2-042).

![Sequence diagram: a stored run is raced as a ghost](diagrams/sequence-race.png)
