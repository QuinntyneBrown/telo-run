# Set speed and incline

> **Replaced on 1 January 2027.** The owner ruled out every treadmill setting. The runner's steps move them: see
> [ADR 0006](../../../adr/0006-steps-move-the-runner.md) and
> [L2-115](../../../specs/L2.md#l2-115-the-runners-own-steps-move-them). What follows is kept as history.

## Overview

Telo Run has no link to the treadmill. The runner reads the speed and incline on the console and sets
the same values in the app. Every other number of the run follows from those two: pace, distance,
position in the race and calories. The controls therefore work with a moving hand, from a metre away.

Local terms:

- **hand-set speed** — speed the runner enters to match the console
- **preset** — walk, jog or run, each holding the last speed used for it
- **speed grid** — whole speeds from 4 to 16 km/h, or 3 to 10 mph, shown by one press
- **speed segment** — stretch of running time at one speed

## Description

### Building blocks

- **`SpeedControl`** (`components`) — group named "Speed on your console". It holds the current value,
  the buttons −0.5, −0.1, +0.1 and +0.5, three presets and "All speeds". It also carries the source word
  "entered". The value here is the run screen's only speed number.
- **`SpeedGrid`** (`components`) — panel with one button for each whole speed. It opens with one press and
  a second press sets the speed and closes it.
- **`InclineControl`** (`components`) — value with −0.5 and +0.5, from 0 to 15 %.
- **`HoldRepeat`** (`components`) — directive that repeats a step 5 times a second while a button is held.
  It stops on release, on losing the pointer and on blur.
- **`speedRules`** (`domain`) — `stepSpeed()`, `limitSpeed()`, `presetAfter()` and unit steps.
- **`RunEngine`** (`domain`) — closes the current speed segment at the time of a change and opens a new
  one.
- **`RunShortcuts`** (`run`) — maps the arrow keys to a step of 0.1 when no field or control uses them.

### Interfaces and data

```ts
interface SpeedSegment { fromMs: number; speedKmh: number; inclinePercent: number; }
distanceAt(segments: readonly SpeedSegment[], runningMs: number): number;  // metres
```

Speed is held in hundredths of a km/h, so 100 steps of 0.1 give exactly 10.0. In imperial units a step
is 0.1 mph, and the stored value is the exact conversion. Allowed values are 0 and 0.5 to 25.0 km/h.
A step below 0.5 goes to 0, and a step above 25.0 stays there. Pace is `60 ÷ speed`, and "—" at 0.

`SettingsRepository` keeps the last speed for each preset. A preset takes the last speed held for 60
seconds within its range: walk below 6.5 km/h, jog to 10, run above.

### Rules worth stating

- The course's hills change neither the hand-set incline nor the distance. The course gradient sits on
  the map, named "Course gradient".
- Incline changes calories from that moment. It does not change pace, because a console already shows
  speed along the belt (A-10).
- The app never changes the speed by itself (L2-016).
- "Match your console, so distance and results are right" shows once for each device.

### Failure handling

- With speed 0 the clock goes on, distance holds and pace reads "—". The screen suggests Pause.
- Settings that cannot be saved leave the presets at their last values in memory.
- Start with no speed asks for one and moves focus to the control.

### Security and privacy

Speed and incline are numbers from the app's own buttons. No free text is accepted.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-010`](../../../specs/L2.md#l2-010-setting-the-console-speed-by-hand) | [`L1-003`](../../../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | **Setting the console speed by hand.**<br>**AC1.** Given the run screen, when it shows, then it has a "Speed on your console" control with the current value and buttons for −0.5, −0.1, +0.1 and +0.5 in the runner's unit, each at least 64 by 64 CSS pixels.<br>**AC2.** Given those controls, when a button is pressed, then the new speed is used within 200 ms. Holding a button repeats the step 5 times a second.<br>**AC3.** Given the control, when the runner uses a preset, then one press sets walk, jog or run to the speeds they last used or, at first, 5.0, 8.0 and 10.0 km/h.<br>**AC4.** Given the control, when the runner wants any whole speed from 4 to 16 km/h, or its nearest whole mile an hour, then it takes at most two presses.<br>**AC5.** Given the control, when a value is set, then it is limited to 0 and 0.5 to 25.0 km/h and never wraps.<br>**AC6.** Given the keyboard, when the runner presses the up or down arrow with no other field or control in use of it, then the speed changes by 0.1.<br>**AC7.** Given race setup, when it shows, then the runner is able to set the speed before the start, and the run begins at that speed. If no speed above 0 is set, start asks for one first.<br>**AC8.** Given a hand-set speed, when it shows, then its source reads entered, and the app says once that it must match the console for distance and results to be right. |
| [`L2-011`](../../../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed) | [`L1-003`](../../../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | **Pace and distance from the set speed.**<br>**AC1.** Given a speed of 10.0 km/h for 3 minutes and then 12.0 km/h for 2 minutes, when distance is read, then it is 0.900 km within 1 m.<br>**AC2.** Given a change of speed, when it is made at any moment, then distance before it uses the old speed and distance after it the new one.<br>**AC3.** Given a speed of 0, when the run is not paused, then running time goes on, distance holds and pace reads "—".<br>**AC4.** Given a run, when its distance is read at any two moments, then the later value is never lower.<br>**AC5.** Given distance or pace, when its source is opened, then it says that it is calculated from the speed the runner set, not measured. |
| [`L2-013`](../../../specs/L2.md#l2-013-setting-the-incline-by-hand) | [`L1-003`](../../../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | **Setting the incline by hand.**<br>**AC1.** Given the run screen, when the runner sets the incline shown on the console, then values from 0 to 15 % in steps of 0.5 are accepted with one press a step, and the source reads entered. It starts at 0 %. Its buttons have the sizes of L2-099.<br>**AC2.** Given an incline change during a run, when it is made, then calories use it from that moment and earlier calories do not change.<br>**AC3.** Given the course climbs or falls, when the runner runs, then the hand-set incline does not change, and the course gradient is shown apart from it and named as the course's. |
| [`L2-014`](../../../specs/L2.md#l2-014-running-without-a-band) | [`L1-003`](../../../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | **Running without a band.**<br>**AC1.** Given no connected device, when the runner completes a race with only a hand-set speed, then the countdown, field, ghosts, standings, music, results, history and progress all work, and heart rate reads "—" with an action to connect the band.<br>**AC2.** Given the band connects during a run, when its first valid reading arrives, then heart rate shows from then on, and the run is not interrupted.<br>**AC3.** Given a browser without Web Bluetooth, when the runner runs a race, then criterion 1 holds, and the action to connect the band explains why it cannot (L2-005). |

## Diagrams

### System context

The runner sets speed and incline in Telo Run. The runner controls the belt and reads its speed at
the treadmill console.

![C4 system context for set speed and incline](diagrams/c4-context.png)

### Containers

Everything here runs in the app. The console and the app are joined only by the runner.

![C4 container view for set speed and incline](diagrams/c4-container.png)

### Components

Buttons send a new speed to the session. The engine turns it into distance.

![C4 component view for set speed and incline](diagrams/c4-component.png)

### Class structure

The engine keeps segments, not a running sum of ticks. Distance is exact at any moment.

![Class diagram for set speed and incline](diagrams/class-structure.png)

### Behaviour — the runner matches a faster belt

Distance before the press uses the old speed, and distance after it the new one (L2-010, L2-011).

![Sequence diagram: the runner matches a faster belt](diagrams/sequence-change.png)
