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
| `running` | pause, end, speed, incline, heart rate | `paused`, `finished` at the distance, `ended` |
| `paused` | resume, end, speed | `resuming`, `ended` |
| `resuming` | pause, end, speed | `paused`, `ended`, or `running` at zero |
| `finished`, `ended` | nothing | end states |

A command that a state does not accept is ignored. It never throws.

### Interfaces and data

```ts
class RunEngine {
  constructor(setup: { distanceM: number | null; speedKmh: number; field: readonly FieldRunner[];
                       body: Body | null; year: number });
  start(at: number): boolean;   cancel(at: number): boolean;   pause(at: number): boolean;
  resume(at: number): boolean;  end(at: number): boolean;      setSpeed(at: number, kmh: number): boolean;
  setIncline(at: number, percent: number): boolean;            setHeartRate(at: number, view: HeartRateView): void;
  advance(at: number): void;    snapshot(at: number): RunSnapshot;   frame(at: number): RaceFrame;
}
```

A command answers `false` when the state does not accept it. Run events, such as a pass or a split, are added with
[the race moments](../../racing/build-the-race-moments/README.md).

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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-032`](../../../specs/L2.md#l2-032-starting-a-run) | [`L1-009`](../../../specs/L1.md#l1-009-run-control) | **Starting a run.**<br>**AC1.** Given race setup or Home, when the runner presses start, then the countdown of 5, 4, 3, 2, 1 is shown in digits at least 96 CSS pixels high, announced to screen readers, and can be cancelled.<br>**AC2.** Given the countdown is shown, when it runs, then the screen says to bring the belt up to speed at the console, and the speed can still be changed.<br>**AC3.** Given the countdown reaches zero, when the run begins, then the run clock, distance and field start together at the hand-set speed.<br>**AC4.** Given the course is still loading, when the runner presses start, then the run can start on the simple view of L2-066 and the course replaces it when ready. |
| [`L2-033`](../../../specs/L2.md#l2-033-pausing-and-resuming) | [`L1-009`](../../../specs/L1.md#l1-009-run-control) | **Pausing and resuming.**<br>**AC1.** Given a run, when the runner presses pause, then the run clock, distance, calories, field and ghosts all hold within 200 ms, and the runners in the scene stand still.<br>**AC2.** Given a run, when it shows in any state, then the pause control is visible without scrolling, nothing covers it, and one press pauses without a question.<br>**AC3.** Given a paused run, when the runner presses resume, then the 5-second countdown runs again and everything continues from where it held, at the speed set before the pause unless the runner changes it.<br>**AC4.** Given a run with pauses, when results show, then they state the running time and the paused time separately, and pace uses the running time.<br>**AC5.** Given a paused run, when it shows, then resume and end run are visible, the screen reminds the runner to stop the belt at the console, and a paused run is never ended by the app. |
| [`L2-034`](../../../specs/L2.md#l2-034-ending-a-run) | [`L1-009`](../../../specs/L1.md#l1-009-run-control) | **Ending a run.**<br>**AC1.** Given a free run, when the runner presses end run and confirms, then the run is stored and its results open within 2 seconds.<br>**AC2.** Given a race, when the runner ends it before the distance is reached, then the run is stored as not finished, with no place, and still counts in distance and time totals.<br>**AC3.** Given a run shorter than 60 seconds or 100 m, when it ends, then the app asks whether to keep it.<br>**AC4.** Given the confirmation, when it shows, then the run goes on behind it, pause stays visible, and dismissing it returns to the run. |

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
