# Last a two-hour run

## Overview

A half marathon on a treadmill takes two hours for many runners. The app stays as quick and exact at the end as
at the start. Everything that grows with time has a limit, and everything that is opened is closed by its owner.

Local terms:

- **owner** — object that opened a resource and closes it
- **soak test** — run in real time over two hours, with memory and frame times recorded

## Description

### Building blocks

- **`Resources`** (`infrastructure`) — small bag for release functions. Each owner has one and empties it when it ends.
  `RunPage`, `RunSession`, `CourseWorld`, `YouTubePlayer` and each band driver use it.
- **`ResourceCounter`** (`e2e/support`) — counts timers, listeners, frames and workers in the page, and geometries,
  textures and programs of the renderer.
- **`RunTrack`** (`domain`) — typed arrays that grow by 30 minutes at a time. 42.2 km at 4 km/h needs 38,000 values.
- **`soak.check.mjs`** — runs two real hours on the published build, and writes memory and frame times each minute.

### Limits on what grows

| Data | Limit |
| --- | --- |
| Points of the run | 16 bytes a second |
| Pace plans | One value a second for each runner |
| Waiting moments | 8 |
| Messages on the screen | 1 in a run |
| Error log | 200 entries |
| Diagnostic recording | 20,000 entries or 3 MB |
| Loaded course sections | 4 |
| Heart rate view | Last reading of each source |

### Waking from a hidden tab

On return, one `advance(now)` takes the engine over the whole gap. Splits, passes and finishes inside it are worked out
in order, and the moment queue keeps only the newest. The scene is placed at the new positions in one frame.

### Interfaces and data

```ts
class Resources { add(release: Release): void; releaseAll(): void; }
```

`releaseAll()` runs each function once, in reverse order, and goes on when one throws.

### Failure handling

- Growing memory fails the soak test, which names the type of object that grew most.
- A lost renderer in a long run follows [render and fall back](../../course/render-and-fall-back/README.md).

### Security and privacy

The reports hold counts and times, not run data.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-093`](../../../specs/L2.md#l2-093-a-two-hour-run) | [`L1-022`](../../../specs/L1.md#l1-022-speed-and-long-run-stability) | **A two-hour run.**<br>**AC1.** Given a race of 2 hours of simulated time with a field of 11, 2 ghosts, the simulated band and the course, when it runs, then it ends with results and no error in the console.<br>**AC2.** Given that run in real time, when memory is measured after 10 minutes and at 2 hours, following garbage collection, then it has grown by at most 50 MB.<br>**AC3.** Given that run, when frame times of the first and last 10 minutes are compared, then the average is at most 10 % slower.<br>**AC4.** Given the runner opens and leaves a run 10 times, when timers, listeners, players and graphics memory are counted, then the tenth leaves no more than the third.<br>**AC5.** Given a hidden or throttled tab for 10 minutes, when it shows again, then time and distance are within 1 second of true, and the field is where it belongs. |

## Diagrams

### Containers

One check runs for two real hours. The rest use the test clock. No other system takes part, so this
view also serves as the system context.

![C4 container view for last a two-hour run](diagrams/c4-container.png)

### Components

Each owner has a bag of release functions and empties it at its end.

![C4 component view for last a two-hour run](diagrams/c4-component.png)

### Class structure

`Resources` is owned by composition. Nothing else holds a release function.

![Class diagram for last a two-hour run](diagrams/class-structure.png)

### Behaviour — the runner leaves a run

Owners release in reverse order, so nothing is left (L2-093 AC4).

![Sequence diagram: the runner leaves a run](diagrams/sequence-leave.png)
