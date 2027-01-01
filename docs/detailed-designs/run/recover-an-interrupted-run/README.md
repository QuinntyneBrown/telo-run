# Recover an interrupted run

## Overview

A browser can crash, a tablet can run out of power and a page can be reloaded by accident. The run so far
is saved every five seconds, so the app offers it back when it opens again. At most five seconds are
missing.

Local terms:

- **draft** — saved copy of the run in progress
- **chunk** — five seconds of run points, stored under its own number

## Description

### Building blocks

- **`RunDraftWriter`** (`run`) — follows the session. After every 5 seconds of running time, and at each
  pause, it saves one chunk and the draft header in one transaction.
- **`RunDraftRepository`** (`api`, `infrastructure`) — `begin()`, `append()`, `load()` and `clear()`.
- **`restoreRun()`** (`domain`) — rebuilds a `RunEngine` from the header and chunks. The engine comes back
  in the state `paused`.
- **`RecoverRunDialog`** (`components`) — "Continue", "Keep what is there" and "Discard".
- **`RecoveryGate`** (`run`) — looks for a draft before Home shows, and offers it first.

### Interfaces and data

```ts
interface RunDraft {
  id: RunId; startedAt: string; plan: RunPlan; seed: number;
  segments: readonly SpeedSegment[]; runningMs: number; pausedMs: number;
  chunks: number; bandTotals: BandTotals | null; music: MusicMode;
}
```

The field is rebuilt from the seed and the running time, so no opponent is stored. Appending writes 80
bytes of points and the header, so the cost does not grow with the length of the run. The draft is
cleared in the transaction that stores the finished run, so a run is never both or neither.

### Failure handling

- **A chunk is missing or damaged.** The run is rebuilt up to the last good chunk, and the dialog says
  how much was recovered.
- **Saving fails during a run.** The run goes on, and one message says it cannot be recovered after a
  reload (L2-086). The writer tries again at the next chunk.
- **The draft belongs to a tab that is still open.** The run lock is held, so nothing is offered
  (L2-003).
- **An unreadable draft** is set aside and reported, and Home opens.

### Security and privacy

A draft has the same privacy as a stored run. "Delete all data" removes it (L2-085).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-035`](../../../specs/L2.md#l2-035-recovering-an-interrupted-run) | [`L1-009`](../../../specs/L1.md#l1-009-run-control) | **Recovering an interrupted run.**<br>**AC1.** Given a run in progress, when 5 seconds of running time have passed since the last save, then the run so far is saved on the device.<br>**AC2.** Given a reload, crash or closed tab during a run, when the app opens again, then it offers to continue, keep or discard the run, and at most 5 seconds of it are missing.<br>**AC3.** Given the runner continues a recovered run, when it opens, then it is paused and the band reconnects only by the runner's action.<br>**AC4.** Given 50 forced reloads, closed tabs and band drops in automated tests, when each run is opened again, then none is lost.<br>**AC5.** Given the time the app was closed, when the run is continued, then that time counts as neither running time nor distance. |

## Diagrams

### Containers

The draft is written beside stored runs and read once when the app opens. No other system takes
part, so this view also serves as the system context.

![C4 container view for recover an interrupted run](diagrams/c4-container.png)

### Components

Writing follows the session. Recovery happens before Home.

![C4 component view for recover an interrupted run](diagrams/c4-component.png)

### Class structure

A draft is a header and numbered chunks. `restoreRun()` returns a paused engine.

![Class diagram for recover an interrupted run](diagrams/class-structure.png)

### Behaviour — a crash is followed by recovery

The run returns paused, and the time the app was closed counts for nothing (L2-035).

![Sequence diagram: a crash is followed by recovery](diagrams/sequence-recover.png)
