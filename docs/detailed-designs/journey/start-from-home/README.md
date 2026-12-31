# Start from Home

## Overview

Home is the screen at `/`. It takes a new runner from an empty browser to a moving run on one
screen, and takes a returning runner to the countdown with one press. The whole success path of the
product begins and ends here: enter details, connect the band, race, read the results and race that
run again.

Local terms:

- **new runner** — runner whose browser holds no finished run and no profile
- **ready race** — run plan already chosen when Home opens, so start needs no further choice
- **run plan** — distance, opponents, level, ghosts and starting speed of one run

A new runner sees the course, the safety notice, the console speed and Start together. The ready race
is 5 km against 7 steady simulated runners. The speed is the only input the runner gives. Height and
weight, the band, music and other races are offered beside it and block nothing.

## Description

### Building blocks

- **`HomePage`** (`run`, route `/`) — reads `HomeStore` and shows one of two layouts: `FirstRun` or
  `ReadyToRun`. An unknown address is not sent here: it opens `NotFoundPage`.
- **`HomeStore`** (`run`) — loads the profile, the newest run and the stored settings, then works out
  the view with `homeView()`.
- **`homeView()`** (`domain`) — pure function from stored facts to `HomeView`. It decides the layout,
  the ready race, and the offers still open.
- **`readyRace()`** (`domain`) — returns the last run plan, or 5 km, 7 steady runners and no speed.
- **`FirstRun`** and **`ReadyToRun`** (`components`) — presentational layouts. Both hold
  `CoursePicture`, `SafetyNotice`, `SpeedControl` and the Start button.
- **`RunStarter`** (`run`) — takes a plan, checks that its speed is above 0 and opens `/run`. Home,
  race setup and results all start a run through it.
- **`BandStatus`** (`components`) — the band's connection state in words, from `Band.state`.

### Interfaces and data

```ts
interface HomeView {
  layout: 'firstRun' | 'readyToRun';
  race: RunPlan;               // speedKmh is null until the runner sets one
  offers: readonly ('body' | 'band' | 'music' | 'otherRaces')[];
  ghostOfLastRun: RunId | null;
}
```

`HomeStore` reads `ProfileRepository`, `RunRepository` and `SettingsRepository`. Home writes only the
speed and the last plan, through `SettingsRepository`. Starting a run from Home adds no route, dialog
or field between the press and the countdown.

### Failure handling

- A speed that is not set keeps Start on the screen. Pressing it moves focus to the speed control with
  "Set the speed on your console first".
- Storage that cannot be read gives the new-runner layout and one message (L2-082). A run still starts.
- A failed course picture leaves its text and a flat outline of the route.
- A last run that is damaged is left out of "Race your last run". Start still works.

### Security and privacy

Home sends no request beyond the app's own files. Height, weight and the band's state never appear in
an address or a log. The YouTube notice opens only after the runner chooses music (L2-073).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-001`](../../../specs/L2.md#l2-001-first-run-to-results-to-ghost) | [`L1-001`](../../../specs/L1.md) | **First run to results to ghost.** A new runner completes the brief's whole success path with the simulated band. |
| [`L2-002`](../../../specs/L2.md#l2-002-home-and-repeat-runs) | [`L1-001`](../../../specs/L1.md) | **Home and repeat runs.** A returning runner starts a run with almost no effort. |

## Diagrams

### System context

The runner opens, starts and reviews runs in Telo Run. Telo Run shows the connection state of the
fitness band. The runner reads the speed from the treadmill console.

![C4 system context for start from Home](diagrams/c4-context.png)

### Containers

The app reads the runner's stored facts, then shows Home. The world module is not needed until a run
starts.

![C4 container view for start from Home](diagrams/c4-container.png)

### Components

`HomePage` renders what `homeView()` decides. `RunStarter` is the single way into a run.

![C4 component view for start from Home](diagrams/c4-component.png)

### Class structure

`HomeStore` turns three repositories into one `HomeView`. `RunStarter` accepts a `RunPlan` and
nothing else.

![Class diagram for start from Home](diagrams/class-structure.png)

### Behaviour — a new runner starts from an empty browser

The runner gives one input, the console speed. Start opens the countdown with no other screen
(L2-001).

![Sequence diagram: a new runner starts from an empty browser](diagrams/sequence-first-run.png)

### Behaviour — a returning runner starts again

One press starts the last race, and two presses race the last run as a ghost (L2-002).

![Sequence diagram: a returning runner starts again](diagrams/sequence-repeat-run.png)
