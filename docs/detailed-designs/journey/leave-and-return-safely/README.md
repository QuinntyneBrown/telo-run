# Leave and return safely

## Overview

A run lasts from a few minutes to two hours, and a stray gesture on a tablet can close the page. This
feature keeps a run going while the runner answers a question, asks the browser to warn before the tab
closes, and stops a second tab from starting another run.

Local terms:

- **leave attempt** — browser back, a link or an address change while a run is in progress
- **run lock** — named browser lock held by the one tab that owns a run

The feature does not store the run. A run that is lost to a crash or a closed tab belongs to
[recover an interrupted run](../../run/recover-an-interrupted-run/README.md).

## Description

### Building blocks

- **`confirmLeaveRun`** (`run`) — `canDeactivate` guard on `/run`. It holds the navigation, opens
  `LeaveRunDialog`, and answers when the runner does. The run goes on behind the dialog.
- **`LeaveRunDialog`** (`components`) — a `ConfirmDialog` with "Keep running" and "End run". It covers
  neither the metrics nor the pause control.
- **`LeaveWarning`** (`run`) — adds a `beforeunload` listener when a run starts and removes it when the
  run ends. A listener left in place would warn on Home.
- **`RunLock`** (`api`) — interface with `acquire()`, `release()` and `held`. `WebRunLock`
  (`infrastructure`) uses the Web Locks API with the name `telo-run-active`.
- **`RunElsewhereNotice`** (`components`) — replaces each Start control in a second tab.

### Interfaces and data

```ts
interface RunLock {
  readonly heldElsewhere: Signal<boolean>;
  acquire(): Promise<'acquired' | 'heldElsewhere' | 'unsupported'>;
  release(): void;
}
```

The browser frees the lock when its tab closes or crashes, so no stored flag can go stale. A second
tab queries the lock when it opens. A `BroadcastChannel` message tells it when the run ends.

### Failure handling

- "Keep running" or Escape cancels the navigation. The address stays `/run`.
- "End run" follows the normal ending, so the run is stored before the page changes (L2-034).
- A browser without Web Locks returns `unsupported`. The run starts, and the single-tab rule falls back
  to the `BroadcastChannel` answer of the other tab within 500 ms.
- The browser decides the wording of its own close warning. The app only requests it.

### Security and privacy

The lock and the channel carry a name and a state. They hold no run data, and other origins cannot
read them.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-003`](../../../specs/L2.md#l2-003-leaving-and-returning-during-a-run) | [`L1-001`](../../../specs/L1.md#l1-001-a-complete-run-from-start-to-finish) | **Leaving and returning during a run.** Moving around the app never loses or ends a run by accident.<br>**AC1.** Given a run in progress, when the runner uses the browser's back action, then the app asks whether to end the run and the run continues until the runner answers.<br>**AC2.** Given a run in progress, when the runner closes or reloads the tab, then the browser's leave warning is requested.<br>**AC3.** Given a run in progress in one tab, when the app opens in a second tab, then the second tab says a run is in progress elsewhere and offers no start. |

## Diagrams

### Containers

Two tabs of the app share one browser lock. The tab that holds it owns the run. No other system
takes part, so this view also serves as the system context.

![C4 container view for leave and return safely](diagrams/c4-container.png)

### Components

The route guard and the unload warning read the same `RunSession`. Both stop acting when the run
ends.

![C4 component view for leave and return safely](diagrams/c4-component.png)

### Class structure

`RunLock` is an interface, so tests of the second tab need no second browser.

![Class diagram for leave and return safely](diagrams/class-structure.png)

### Behaviour — the runner uses back during a run

The navigation waits for the answer while the run goes on (L2-003 AC1).

![Sequence diagram: the runner uses back during a run](diagrams/sequence-leave.png)

### Behaviour — a second tab opens during a run

The second tab reads the lock and offers no Start (L2-003 AC3).

![Sequence diagram: a second tab opens during a run](diagrams/sequence-second-tab.png)
