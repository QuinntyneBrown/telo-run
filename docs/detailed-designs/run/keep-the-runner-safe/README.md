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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-015`](../../../specs/L2.md#l2-015-the-console-and-safety-key-always-win) | [`L1-004`](../../../specs/L1.md#l1-004-treadmill-safety-and-honesty) | **The console and safety key always win.**<br>**AC1.** Given a device with no finished run, when the screen with start shows, then a notice beside start says in plain words that the app cannot start, slow or stop the treadmill, that the runner controls it from its console, that the safety key and the console always win, and to clip on the safety key. It needs no extra press.<br>**AC2.** Given any run screen, when the runner opens the speed panel, then "Control the treadmill from its console. The safety key and the console always win." is visible.<br>**AC3.** Given help or settings, when the runner opens safety, then the same notice can be read at any time. |
| [`L2-016`](../../../specs/L2.md#l2-016-no-treadmill-connection-or-control) | [`L1-004`](../../../specs/L1.md#l1-004-treadmill-safety-and-honesty) | **No treadmill connection or control.**<br>**AC1.** Given the app's code, when it is searched, then it holds no treadmill driver, no simulated treadmill, no belt command and no Fitness Machine Service (`0x1826`) request.<br>**AC2.** Given any control or message, when its words are reviewed, then none implies that the app moves, slows or stops the belt. Controls say "Pause run" and "End run", never "Stop" alone.<br>**AC3.** Given the runner pauses, ends or finishes a run, or a countdown begins, when the screen changes, then it says in one short line what to do at the console, for example "Slow the belt at the console".<br>**AC4.** Given the race calls for more effort, when a message shows, then the app never asks the runner to set a given belt speed and never changes the hand-set speed by itself. |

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
