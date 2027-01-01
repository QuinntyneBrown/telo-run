# Load and respond fast

## Overview

A new runner should be able to start within a minute, and a press during a run should act at once. This feature
keeps the first screen small, loads everything else when it is needed, and keeps heavy work away from presses.

Local terms:

- **first screen** — Home with its styles, fonts and picture
- **interaction delay** — time from a press to the next painted frame that shows its effect

## Description

### Building blocks

- **Lazy routes** (`run`) — only `HomePage` and what it needs are in the first bundle. Each other route, the world
  module, the YouTube adapter, the Bluetooth drivers and the import and export code are loaded on demand.
- **`RunPage` preloading** (`run`) — the run route and speed control load when the browser is idle after Home has
  shown. A press on Start never waits for a route.
- **`first-screen.check.mjs`** — adds up the compressed size of what `/` requests.
- **`load-speed.check.mjs`** — measures largest content, layout shift and the second visit on the published build.
- **`InteractionTimer`** (`e2e/support`) — reads event timing entries for each press and gives percentiles.
- **`idleWork()`** (`infrastructure`) — runs long work in pieces of at most 50 ms and stops for input.

### Budgets

| Part of the first screen | Compressed |
| --- | --- |
| JavaScript, limit 250 kB | Angular and router 95 kB, app and components 90 kB, rest spare |
| Other files, limit 250 kB | Course picture 120 kB, two font files 70 kB, styles 25 kB, rest spare |

The split is a target to work to, not a measurement.

### How a press stays fast

- `SpeedControl` and `PauseButton` change their own text first. The engine and the other readers follow in the same
  task.
- `RunPage` uses signals with change detection on push, so a tick updates only the texts that changed.
- The scene draws in its own animation frame and gives way when a press waits.
- Shaders are compiled during the countdown or behind the simple view, not in the middle of a run.

### Interfaces and data

The budgets are in `frontend/tools/checks/budgets.json`. `angular.json` repeats the JavaScript limit as an error, so
`npm run build` fails as well.

### Failure handling

- A lazy part that fails to load shows "This part could not be loaded" with "Try again". The run route is loaded in
  advance and is in the service worker's first group.
- A build over budget fails and names the largest files.

### Security and privacy

Measures are taken by tests. The published app reports no timing to anyone.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-092`](../../../specs/L2.md#l2-092-loading-and-response) | [`L1-022`](../../../specs/L1.md#l1-022-speed-and-long-run-stability) | **Loading and response.**<br>**AC1.** Given the first screen, when its transferred size is measured, then its JavaScript is at most 250 kB compressed and its other files at most 250 kB.<br>**AC2.** Given a simulated Fast 4G network and a processor slowed 4 times, when the app is first opened, then its largest content shows within 2.5 seconds and layout shift is at most 0.1.<br>**AC3.** Given any press or key, when it is handled, then the screen responds within 200 ms at the 75th percentile, and during a run at the 95th for pause and speed.<br>**AC4.** Given a second visit, when the app opens, then the first screen shows within 1 second on the build computer. |

## Diagrams

### Containers

The first answer is small. The service worker makes the second visit independent of the network. No
other system takes part, so this view also serves as the system context.

![C4 container view for load and respond fast](diagrams/c4-container.png)

### Components

Only what Home needs is loaded first.

![C4 component view for load and respond fast](diagrams/c4-component.png)

### Class structure

Budgets are data that two checks and the build read.

![Class diagram for load and respond fast](diagrams/class-structure.png)

### Behaviour — a press during a heavy moment

The control answers before the rest of the work (L2-092 AC3).

![Sequence diagram: a press during a heavy moment](diagrams/sequence-press.png)
