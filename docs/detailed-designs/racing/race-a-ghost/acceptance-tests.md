# Acceptance tests: race a ghost

Each scenario shall fail for the expected reason before the code of
[race a ghost](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** a finished run stores no points.

## Test data and page objects

`RaceSetupPage`, `GhostPicker`, `RunPage`, `Standings`, `ResultsPage` and `HistoryPage`. Data:
`aRunWithPaces([10, 3], [12, 2])`, five runs of different distances, and one with damaged points.

## [L2-040](../../../specs/L2.md#l2-040-recording-a-run-to-race-later): Recording a run to race later

### L2-040 AC1

> Given a run, when it is recorded, then a point is stored for each second of running time with elapsed time, distance, speed, incline and heart rate, each with its source.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-recorder.spec.ts`; Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "one point for each second"
- **Arrange:** A run of 5 minutes with a pause, a change of speed and heart rate from the simulated band.
- **Act:** Record it, then read the export in the browser.
- **Assert:** There are 301 points, each with elapsed time, distance, speed, incline and heart rate. Speed is entered, distance calculated, heart rate simulated.

### L2-040 AC2

> Given a recorded run, when it is stored, then its distances never decrease and the last point matches the stored total distance and time exactly.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-recorder.spec.ts`
- **Test:** "the last point is the total"
- **Arrange:** A race that ends at 1,234.56 seconds.
- **Act:** Finish the recording.
- **Assert:** Distance never falls, and the last point holds exactly the stored time and distance.

### L2-040 AC3

> Given a run of 2 hours, when it is stored, then its points take at most 1 MB on the device.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-points-codec.spec.ts`
- **Test:** "two hours are small"
- **Arrange:** 7,201 points.
- **Act:** Pack them.
- **Assert:** The bytes are at most 1 MB (115,216 plus a header) and read back equal.

## [L2-041](../../../specs/L2.md#l2-041-choosing-ghosts): Choosing ghosts

### L2-041 AC1

> Given stored runs, when the runner opens ghosts in race setup, then up to 3 are chosen from a list that shows date, distance, time and pace.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "up to three ghosts can be chosen"
- **Arrange:** Five suitable runs.
- **Act:** Tick four.
- **Assert:** Each row shows date, distance, time and pace. After three the rest are off with "Three ghosts at most".

### L2-041 AC2

> Given a race distance, when the list shows, then only runs that covered at least that distance can be chosen, the best at that distance is marked, and the rest say why they cannot.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "only runs that are long enough can be chosen"
- **Arrange:** Runs of 3, 5, 5 and 10 km and a 5 km race.
- **Act:** Open the list.
- **Assert:** The 3 km run is off with "Shorter than 5 km". The fastest over 5 km is marked "Best at 5 km".

### L2-041 AC3

> Given a free run, when the list shows, then every kept run can be chosen.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "a free run takes any run"
- **Arrange:** The same runs.
- **Act:** Choose a free run.
- **Assert:** All four can be ticked.

### L2-041 AC4

> Given no suitable run, when ghosts show, then the app says so and how to get one, and the race can go ahead without.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "no suitable run is explained"
- **Arrange:** One run of 1 km and a 5 km race.
- **Act:** Choose ghosts.
- **Assert:** "No run of 5 km yet. Finish one to race it here." shows, and Start works.

### L2-041 AC5

> Given results or a run in the history, when the runner presses race it, then the countdown begins with it as a ghost over the same distance. Race setup can also choose it as a ghost.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "any past run can be raced from where it is"
- **Arrange:** Results, and a run in the history.
- **Act:** Press "Race this run" in each.
- **Assert:** The countdown begins with that run as the ghost over its distance. Race setup did not open.

## [L2-042](../../../specs/L2.md#l2-042-replaying-the-recorded-pace): Replaying the recorded pace

### L2-042 AC1

> Given a ghost, when a race has run for t seconds, then the ghost's distance is the recorded distance at t, read between points by straight line, within 1 m.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/ghost-plan.spec.ts`
- **Test:** "the distance matches the record"
- **Arrange:** `aRunWithPaces([10, 3], [12, 2])`.
- **Act:** Read each half second.
- **Assert:** Each value is within 1 m of the straight line between points.

### L2-042 AC2

> Given a ghost whose recorded pace changed, when it is replayed, then it speeds up and slows down at the same times. It is never drawn at the average pace.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/ghost-plan.spec.ts`; Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "the pace changes when it did"
- **Arrange:** The same run.
- **Act:** Read 180 and 300 seconds.
- **Assert:** 500 m and 900 m. An even pace would give 540 m at 180 seconds. On screen the gap to the ghost changes direction after 3:00.

### L2-042 AC3

> Given a recording with pauses, when it is replayed, then the paused time is left out.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/ghost-plan.spec.ts`
- **Test:** "pauses are left out"
- **Arrange:** A run with a pause of 60 seconds.
- **Act:** Replay it.
- **Assert:** It ends at its running time and never stands still for a second.

### L2-042 AC4

> Given a ghost reaches the race distance or the end of its recording, when the race continues, then it is shown as finished or ended and leaves the course.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/ghost-plan.spec.ts`; Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "a ghost finishes and leaves"
- **Arrange:** A ghost faster than the runner.
- **Act:** Run until it finishes.
- **Assert:** Standings read "Finished 24:10" and the map no longer shows it. In a free run it reads "Ended".

### L2-042 AC5

> Given a ghost in the scene, when it is drawn, then it is a translucent runner with a label giving its date, distinct from the field without relying on colour alone.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "a ghost looks and reads like one"
- **Arrange:** A race with one ghost and 3 runners.
- **Act:** Read the course view and its text equivalent.
- **Assert:** The label reads "You, 4 December". Its row has the ghost shape and the word "Ghost".

### L2-042 AC6

> Given a damaged recording, when it is chosen, then the app says the run cannot be raced, the rest of the race works, and the run is not deleted.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-ghost.spec.ts`
- **Test:** "a damaged run cannot be raced and is kept"
- **Arrange:** A run with damaged points.
- **Act:** Choose it and start.
- **Assert:** "This run cannot be raced" shows and the race goes on without it.
- **Failure and recovery:** History still lists the run.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | **Damaged points.** The codec finds a wrong count, falling distance or a value out of range. The picker says "This run cannot be raced", and the run stays in the history. | [L2-042 AC6](#l2-042-ac6), [F1](#f1) |
| F2 | **A ghost that ends early** in a free run is shown as ended, and leaves the course. | [L2-042 AC4](#l2-042-ac4) |
| F3 | **No suitable run.** The picker says how to get one, and Start stays on. | [L2-041 AC4](#l2-041-ac4) |

### F1

> **Damaged points.** The codec finds a wrong count, falling distance or a value out of range. The picker says "This run cannot be raced", and the run stays in the history.

- **Traces to:** [L2-040](../../../specs/L2.md#l2-040-recording-a-run-to-race-later)
- **Proof:** Unit test — `frontend/projects/domain/src/run/run-points-codec.spec.ts`
- **Test:** "each kind of damage is refused with its reason"
- **Arrange:** Packed points of 5 minutes, and copies with a count one too high, a distance that falls, and a speed of 300 km/h.
- **Act:** Unpack each.
- **Assert:** Each copy gives a reason and no points, and nothing is thrown.
- **Failure and recovery:** The undamaged points unpack to the values that were packed.
