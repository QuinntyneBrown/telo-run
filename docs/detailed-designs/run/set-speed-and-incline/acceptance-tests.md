# Acceptance tests: set speed and incline

Each scenario shall fail for the expected reason before the code of
[set speed and incline](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the run screen has no group named "Speed on your console".

## Test data and page objects

`RunPage`, `RaceSetupPage`, `SpeedControl`, `InclineControl`, `MetricTile`, `SourceDetails` and
`CourseMap`. Data: `aProfile()`. Exact distances use `clock`.

## [L2-010](../../../specs/L2.md#l2-010-setting-the-console-speed-by-hand): Setting the console speed by hand

### L2-010 AC1

> Given the run screen, when it shows, then it has a "Speed on your console" control with the current value and buttons for −0.5, −0.1, +0.1 and +0.5 in the runner's unit, each at least 64 by 64 CSS pixels.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "the speed buttons are large"
- **Arrange:** A run at 10.0 km/h.
- **Act:** Read the box of each button.
- **Assert:** −0.5, −0.1, +0.1 and +0.5 show beside "10.0", and each box is at least 64 × 64 CSS pixels. In imperial units the same four steps are in mph.

### L2-010 AC2

> Given those controls, when a button is pressed, then the new speed is used within 200 ms. Holding a button repeats the step 5 times a second.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`; Unit test — `frontend/projects/components/src/speed-control/hold-repeat.spec.ts`
- **Test:** "a press acts at once and holding repeats"
- **Arrange:** A run at 10.0 km/h.
- **Act:** Press +0.1 and time it, then hold +0.1 for 1 second of clock time.
- **Assert:** 10.1 shows within 200 ms. Holding adds 5 more steps.
- **Failure and recovery:** Moving the pointer off the button stops the repeat.

### L2-010 AC3

> Given the control, when the runner uses a preset, then one press sets walk, jog or run to the speeds they last used or, at first, 5.0, 8.0 and 10.0 km/h.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`; Unit test — `frontend/projects/domain/src/run/speed-rules.spec.ts`
- **Test:** "presets start at 5, 8 and 10 and then learn"
- **Arrange:** Empty settings.
- **Act:** Press Walk, Jog and Run. Then hold 11.0 km/h for 60 seconds, end the run and start another.
- **Assert:** The values are 5.0, 8.0 and 10.0. Run then gives 11.0.

### L2-010 AC4

> Given the control, when the runner wants any whole speed from 4 to 16 km/h, or its nearest whole mile an hour, then it takes at most two presses.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "any whole speed takes two presses"
- **Arrange:** A run, first in metric and then in imperial.
- **Act:** For each whole speed from 4 to 16 km/h, open "All speeds" and press it.
- **Assert:** Each takes at most 2 presses and shows that speed. In imperial units 3 to 10 mph are offered.

### L2-010 AC5

> Given the control, when a value is set, then it is limited to 0 and 0.5 to 25.0 km/h and never wraps.

- **Proof:** Unit test — `frontend/projects/domain/src/run/speed-rules.spec.ts`; Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "the speed stays within its limits"
- **Arrange:** 0, 0.5, 24.9 and 25.0 km/h.
- **Act:** Step below and above each.
- **Assert:** 0.5 − 0.1 gives 0, 0 + 0.1 gives 0.5, and 25.0 + 0.5 gives 25.0. Nothing is negative or wraps.

### L2-010 AC6

> Given the keyboard, when the runner presses the up or down arrow with no other field or control in use of it, then the speed changes by 0.1.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "arrow keys change the speed"
- **Arrange:** A run with focus on the page.
- **Act:** Press the up arrow twice and the down arrow once.
- **Assert:** The speed rises by 0.1 in all.
- **Failure and recovery:** With focus in the playlist's name field, the arrows leave the speed unchanged.

### L2-010 AC7

> Given race setup, when it shows, then the runner is able to set the speed before the start, and the run begins at that speed. If no speed above 0 is set, start asks for one first.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "race setup sets the first speed"
- **Arrange:** Race setup, no stored speed.
- **Act:** Press Start, then set 9.0 and press Start.
- **Assert:** The first press asks for a speed. The run then begins at 9.0.

### L2-010 AC8

> Given a hand-set speed, when it shows, then its source reads entered, and the app says once that it must match the console for distance and results to be right.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "the source is stated and the reminder comes once"
- **Arrange:** Empty storage.
- **Act:** Start two runs one after the other.
- **Assert:** "entered" is visible beside the speed. "Match your console, so distance and results are right" shows in the first run only.

## [L2-011](../../../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed): Pace and distance from the set speed

### L2-011 AC1

> Given a speed of 10.0 km/h for 3 minutes and then 12.0 km/h for 2 minutes, when distance is read, then it is 0.900 km within 1 m.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "two speeds add up exactly"
- **Arrange:** 10.0 km/h for 3 minutes, then 12.0 for 2 minutes.
- **Act:** Read the distance.
- **Assert:** 900 m within 1 m.

### L2-011 AC2

> Given a change of speed, when it is made at any moment, then distance before it uses the old speed and distance after it the new one.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "a change splits the distance at its own time"
- **Arrange:** A change at 90.4 seconds, between ticks.
- **Act:** Read just before, at and after it.
- **Assert:** Each part uses its own speed. Tick rates of 1 s and 60 s give the same total.

### L2-011 AC3

> Given a speed of 0, when the run is not paused, then running time goes on, distance holds and pace reads "—".

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`; Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "speed 0 holds distance but not time"
- **Arrange:** A run at 10 km/h for 1 minute.
- **Act:** Set the speed to 0 and run the clock 30 seconds.
- **Assert:** Time reads 01:30, distance is unchanged and pace reads "—".
- **Failure and recovery:** Setting 10.0 again continues the distance.

### L2-011 AC4

> Given a run, when its distance is read at any two moments, then the later value is never lower.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "distance never falls"
- **Arrange:** 1,000 seeded random command lists.
- **Act:** Read at random increasing times.
- **Assert:** No later value is lower.

### L2-011 AC5

> Given distance or pace, when its source is opened, then it says that it is calculated from the speed the runner set, not measured.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "distance and pace explain themselves"
- **Arrange:** A run in progress.
- **Act:** Press the source word of distance, then of pace.
- **Assert:** Each says it is calculated from the speed the runner set, not measured.

## [L2-013](../../../specs/L2.md#l2-013-setting-the-incline-by-hand): Setting the incline by hand

### L2-013 AC1

> Given the run screen, when the runner sets the incline shown on the console, then values from 0 to 15 % in steps of 0.5 are accepted with one press a step, and the source reads entered. It starts at 0 %. Its buttons have the sizes of L2-099.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`; Unit test — `frontend/projects/domain/src/run/speed-rules.spec.ts`
- **Test:** "incline moves in half percents"
- **Arrange:** A run at 0 %.
- **Act:** Press +0.5 thirty-one times, then −0.5 once.
- **Assert:** The value starts at 0 %, stops at 15 % and then reads 14.5 %. "entered" is visible, and buttons are at least 64 × 64 CSS pixels.

### L2-013 AC2

> Given an incline change during a run, when it is made, then calories use it from that moment and earlier calories do not change.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "incline changes calories from then on"
- **Arrange:** 70 kg at 10 km/h, 1 % after 5 minutes.
- **Act:** Read calories at 5 and 10 minutes.
- **Assert:** 64.4 kcal at 5 minutes and 131.5 at 10, each within 0.1.

### L2-013 AC3

> Given the course climbs or falls, when the runner runs, then the hand-set incline does not change, and the course gradient is shown apart from it and named as the course's.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "the course's hills leave the incline alone"
- **Arrange:** A test course that climbs 8 %.
- **Act:** Run over the climb.
- **Assert:** The incline still reads 0 %, and "Course gradient 8 %" shows on its own in the details.

## [L2-014](../../../specs/L2.md#l2-014-running-without-a-band): Running without a band

### L2-014 AC1

> Given no connected device, when the runner completes a race with only a hand-set speed, then the countdown, field, ghosts, standings, music, results, history and progress all work, and heart rate reads "—" with an action to connect the band.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "a whole race works without a band"
- **Arrange:** No device, `YouTubeStub`, one stored run.
- **Act:** Race 1 mile against 3 runners and 1 ghost with music, to the results.
- **Assert:** Countdown, standings, music, results, history and progress all work. Heart rate reads "—" with "Connect band".

### L2-014 AC2

> Given the band connects during a run, when its first valid reading arrives, then heart rate shows from then on, and the run is not interrupted.

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "a band can join a run"
- **Arrange:** The race above, half way.
- **Act:** Connect the simulated band.
- **Assert:** Heart rate shows from its first reading. The elapsed time never stops, and the recording has no heart rate before it.
- **Failure and recovery:** Closing the connect panel without a device leaves the run as it was.

### L2-014 AC3

> Given a browser without Web Bluetooth, when the runner runs a race, then criterion 1 holds, and the action to connect the band explains why it cannot (L2-005).

- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "a browser without Bluetooth races too"
- **Arrange:** `navigator.bluetooth` removed.
- **Act:** Repeat the race, then press "Connect band".
- **Assert:** The race completes. The action explains why this browser cannot connect.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | With speed 0 the clock goes on, distance holds and pace reads "—". The screen suggests Pause. | [L2-011 AC3](#l2-011-ac3), [F1](#f1) |
| F2 | Settings that cannot be saved leave the presets at their last values in memory. | [L2-010 AC3](#l2-010-ac3), [F2](#f2) |
| F3 | Start with no speed asks for one and moves focus to the control. | [L2-010 AC7](#l2-010-ac7) |

### F1

> With speed 0 the clock goes on, distance holds and pace reads "—". The screen suggests Pause.

- **Traces to:** [L2-011](../../../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed)
- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "speed 0 suggests Pause"
- **Arrange:** A run at 10 km/h for 1 minute.
- **Act:** Set the speed to 0 and run the clock 5 seconds.
- **Assert:** A line suggests "Pause run". The run is not paused by itself, and the time goes on.
- **Failure and recovery:** Set 10.0 again. The line goes, and the distance rises.

### F2

> Settings that cannot be saved leave the presets at their last values in memory.

- **Traces to:** [L2-010](../../../specs/L2.md#l2-010-setting-the-console-speed-by-hand)
- **Proof:** Playwright — `frontend/e2e/specs/run/set-speed-and-incline.spec.ts`
- **Test:** "presets learn even when they cannot be saved"
- **Arrange:** Empty settings and `faults.storage('settings', 'refused')`.
- **Act:** Hold 11.0 km/h for 60 seconds, end the run, start another and press Run.
- **Assert:** The speed reads 11.0, and the run is not held up.
- **Failure and recovery:** After a reload Run gives 10.0. After `faults.clear()`, hold 11.0 again for 60 seconds and reload. Run gives 11.0.
