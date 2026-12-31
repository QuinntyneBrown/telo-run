# Start, pause and end a run

## Overview

A run has a clear beginning, can be held at any moment and ends on purpose. The countdown gives the runner
time to bring the belt up to speed. Pause holds everything, including the race. Ending asks once, so a
slip of the hand never ends a run.

Local terms:

- **running time** — time of a run without its pauses
- **countdown** — five seconds shown before a start and before a resume
- **hold** — clock, distance, calories, field and ghosts all standing still

## Description

### Building blocks

- **`RunPage`** (`run`, route `/run`) — the run screen. `PauseButton` is always in it, outside any panel,
  and no layer may be placed above it.
- **`RunSession`** (`run`) — owns one `RunEngine`. It stamps commands with the clock, publishes the
  snapshot, and stores the run at the end.
- **`RunEngine`** (`domain`) — the state machine below.
- **`Countdown`** (`components`) — digits at least 96 CSS pixels high, with Cancel and the speed control.
- **`EndRunDialog`** and **`KeepShortRunDialog`** (`components`) — questions shown beside the metrics.

| State | Accepts | Leads to |
| --- | --- | --- |
| `ready` | start | `countdown` |
| `countdown` | cancel, speed | `ready`, or `running` at zero |
| `running` | pause, end, speed, incline | `paused`, `finished` at the distance, `ended` |
| `paused` | resume, end, speed | `resuming`, `ended` |
| `resuming` | pause, speed | `paused`, or `running` at zero |
| `finished`, `ended` | nothing | end states |

A command that a state does not accept is ignored and logged. It never throws.

### Interfaces and data

```ts
class RunEngine {
  constructor(plan: RunPlan, course: CourseData, field: readonly PacePlan[]);
  start(at: number): void;      pause(at: number): void;    resume(at: number): void;
  end(at: number): void;        advance(at: number): readonly RunEvent[];
  snapshot(at: number): RunSnapshot;
}
```

The countdown length is 5 seconds (A-05). Running time counts only `running`. Paused time counts
`paused` and `resuming`. A run shorter than 60 seconds or 100 m asks before it is kept. `RunSession.end()`
builds the `StoredRun` and saves it in one transaction with its points.

### Failure handling

- **The course is not ready.** The run starts on the simple view, and the course replaces it when loaded
  (L2-066). Start never waits for it.
- **Saving fails.** The run stays in memory, and results open with "Not stored yet" (L2-086).
- **The dialog is dismissed.** The run went on behind it, so nothing is lost.
- **Pause during a countdown to resume** returns to the hold.

### Security and privacy

The run is stored only on the device. No state of the run appears in an address.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-032`](../../../specs/L2.md#l2-032-starting-a-run) | [`L1-009`](../../../specs/L1.md) | **Starting a run.** |
| [`L2-033`](../../../specs/L2.md#l2-033-pausing-and-resuming) | [`L1-009`](../../../specs/L1.md) | **Pausing and resuming.** |
| [`L2-034`](../../../specs/L2.md#l2-034-ending-a-run) | [`L1-009`](../../../specs/L1.md) | **Ending a run.** |

## Diagrams

### Containers

The run lives in the app. The database receives it once at the end, and drafts on the way. No other
system takes part, so this view also serves as the system context.

![C4 container view for start, pause and end a run](diagrams/c4-container.png)

### Components

The page sends intents. The session stamps them with a time, and the engine decides.

![C4 component view for start, pause and end a run](diagrams/c4-component.png)

### Class structure

`RunState` is a closed set. The engine is the only class that changes it.

![Class diagram for start, pause and end a run](diagrams/class-structure.png)

### Behaviour — the countdown leads into the run

Clock, distance and field start together at zero (L2-032).

![Sequence diagram: the countdown leads into the run](diagrams/sequence-start.png)

### Behaviour — the runner pauses, resumes and ends

Pause takes one press and holds everything. Ending asks once (L2-033, L2-034).

![Sequence diagram: the runner pauses, resumes and ends](diagrams/sequence-pause-end.png)
