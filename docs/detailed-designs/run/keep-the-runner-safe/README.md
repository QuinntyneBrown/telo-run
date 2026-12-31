# Keep the runner safe

## Overview

The runner stands on a moving belt that Telo Run cannot see, slow or stop. A person who believed
otherwise could be hurt. This feature makes the limits plain at each moment that matters, words every
control so it never suggests power over the belt, and proves that no treadmill code exists.

Local terms:

- **safety notice** — short text that names the console and the safety key as the things that always win
- **console line** — one short line that says what to do at the console now

## Description

### Building blocks

- **`SafetyNotice`** (`components`) — the full notice. It shows beside Start until the device holds a
  finished run, and at any time under Help and Settings.
- **`ConsoleLine`** (`components`) — one line under the metrics, set by the run's state.
- **`safetyText`** (`domain`) — one constant file with every sentence below, so a review covers one place
  and no screen invents its own wording.
- **`safety-words.check.mjs`** — searches the text of every template and message for forbidden forms.
- **`no-treadmill.check.mjs`** — searches the code for treadmill drivers, belt commands and the service
  `0x1826`.

### Text

| Moment | Text |
| --- | --- |
| Beside Start, first runs | "This app cannot start, slow or stop your treadmill. Control it from its console. The safety key and the console always win. Clip on the safety key before you run." |
| Speed panel | "Control the treadmill from its console. The safety key and the console always win." |
| Countdown | "Bring the belt up to speed at the console" |
| Pause | "Stop the belt at the console" |
| End or finish | "Slow the belt at the console" |

Controls read "Pause run" and "End run". The word "Stop" never stands alone on a control. Encouragement
never names a belt speed: a race message may say "2 seconds to Amara", and shall not say "Go to 12 km/h".

### Interfaces and data

`SafetyNotice` reads one fact, whether a finished run exists, from `RunRepository`. It needs no press
and stores nothing. `RunEngine` accepts speed only from `RunSession.setSpeed()`, which has two callers:
the speed control and the keyboard shortcut.

### Failure handling

When stored runs cannot be read, the notice shows. A missing text key fails the build.

### Security and privacy

A build check refuses any request for the Fitness Machine Service. The Permissions Policy and the
connector's list back it up (L2-017, L2-089).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-015`](../../../specs/L2.md#l2-015-the-console-and-safety-key-always-win) | [`L1-004`](../../../specs/L1.md) | **The console and safety key always win.** |
| [`L2-016`](../../../specs/L2.md#l2-016-no-treadmill-connection-or-control) | [`L1-004`](../../../specs/L1.md) | **No treadmill connection or control.** |

## Diagrams

### System context

The runner reads what the app cannot do in Telo Run. The runner controls the belt and the safety key
at the treadmill console.

![C4 system context for keep the runner safe](diagrams/c4-context.png)

### Containers

Safety text is part of the app. Repository checks guard the wording and the absence of treadmill
code.

![C4 container view for keep the runner safe](diagrams/c4-container.png)

### Components

All safety text comes from one constant file that components render and checks read.

![C4 component view for keep the runner safe](diagrams/c4-component.png)

### Class structure

The engine takes speed from one session method. No type of the app stands for a treadmill.

![Class diagram for keep the runner safe](diagrams/class-structure.png)

### Behaviour — the console line follows the run

Each change of state names what to do at the console (L2-016 AC3).

![Sequence diagram: the console line follows the run](diagrams/sequence-states.png)
