# Acceptance tests: build the race moments

Each scenario shall fail for the expected reason before the code of
[build the race moments](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** no message appears when a rival passes.

## Test data and page objects

`RunPage`, `MomentBanner`, `Standings`, `CourseMap` and `ResultsPage`. Data: a race of 1.2 km with rivals
whose exact paces are set by the seed hook.

## [L2-045](../../../specs/L2.md#l2-045-moments-of-tension): Moments of tension

### L2-045 AC1

> Given a race, when the runner passes or is passed, then a short message names who, for 3 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "a pass is named for three seconds"
- **Arrange:** A rival 5 m ahead at a slower pace.
- **Act:** Run the clock over the pass, then 3 seconds.
- **Assert:** "You passed Amara" shows, then leaves. Being passed names the rival too.
- **Failure and recovery:** With the scene lost, the message still shows.

### L2-045 AC2

> Given a race of 1 km or more, when the last 400 m begin, then the screen marks the final stretch, and shows the time gap to the next place.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "the last 400 m are marked"
- **Arrange:** A race of 1.2 km and one of 0.9 km.
- **Act:** Run to 400 m left.
- **Assert:** "Final stretch" shows with the time to the next place in the first race only.

### L2-045 AC3

> Given a runner within 3 seconds ahead or behind, when it stays so for 10 seconds, then the closest rival is highlighted.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "a close rival is highlighted"
- **Arrange:** A rival 2 seconds behind for 12 seconds.
- **Act:** Run the clock 9, then 11 seconds.
- **Assert:** The gap tile gets the "Close rival" mark after 10 seconds. It leaves when the gap grows above 3 seconds.

### L2-045 AC4

> Given each kilometre or mile, when it is completed, then its split time shows for 5 seconds with the difference from the previous one.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "each split shows its difference"
- **Arrange:** 10 km/h for 1 km, then 12 km/h.
- **Act:** Run past 1 km and 2 km.
- **Assert:** "Kilometre 1: 6:00", then "Kilometre 2: 5:00, 1:00 faster", 5 seconds each. In imperial units the splits are miles.

### L2-045 AC5

> Given several messages at once, when they show, then only one is visible at a time, none covers pause, place, speed or distance, at least 5 seconds pass between messages except for the start and the finish, and one that holds a number takes the place of a gap so that the limit of L2-004 holds.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "one calm message at a time"
- **Arrange:** A pass, a split and the final stretch within 2 seconds.
- **Act:** Step the clock by 0.5 seconds for 30 seconds.
- **Assert:** At most one message shows. None overlaps pause, place, speed or distance. 5 seconds lie between two, and the count of numbers never passes 8.

### L2-045 AC6

> Given any message, when it is worded, then it encourages, never mocks, and never tells the runner to exceed their limits.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "every message is kind"
- **Arrange:** All texts of `momentText`, shown in a race through each moment.
- **Act:** Read them.
- **Assert:** None is on the list of mocking or commanding words, and none has a speed or pace to reach.

## [L2-046](../../../specs/L2.md#l2-046-race-start): Race start

### L2-046 AC1

> Given a race, when the countdown shows, then the runner and the field are already running towards the start line, and all of them cross it together when the countdown reaches zero. Time, distance and calories count from zero.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "everyone crosses the line together at zero"
- **Arrange:** A race against 7 runners.
- **Act:** Read the map and the course view's text at countdown 3, then 1 second after zero.
- **Assert:** At 3 all 8 are running, behind the line, with race distance 0. At zero all 8 are within 0.1 m of the line. A second later every distance is above 0.

### L2-046 AC2

> Given the start, when the first 5 seconds pass, then no two runners in the scene occupy the same space.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "nobody shares a place at the start"
- **Arrange:** A field of 11 and 3 ghosts, with figure positions read from the test course scene.
- **Act:** Step through the first 5 seconds.
- **Assert:** Any two figures are at least 0.5 m apart.

## [L2-047](../../../specs/L2.md#l2-047-race-finish): Race finish

### L2-047 AC1

> Given the runner reaches the race distance, when the finish is recorded, then the time is interpolated between readings to 0.1 second, and the run screen itself becomes the result: it shows the finish line, place and time at once and stays until the runner leaves it.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`; Unit test — `frontend/projects/domain/src/racing/finish-time.spec.ts`
- **Test:** "the finish time is exact to a tenth"
- **Arrange:** 5 km at 11.0 km/h with ticks of 250 ms.
- **Act:** Run to the finish.
- **Assert:** The time is 27:16.4. The line, time and place show on the run screen, and still do a minute later.

### L2-047 AC2

> Given the finish, when it shows, then a line reminds the runner to slow the belt at the console, race this run is the main action, and the full results are one press away.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "the finish leads on"
- **Arrange:** The finish above.
- **Act:** Read the finish, then press "Details".
- **Assert:** "Slow the belt at the console" and "Race this run" show at once. One press opens the full results.
- **Failure and recovery:** With navigation blocked by a failed chunk, the finish stays, and the same press works when the chunk loads.

### L2-047 AC3

> Given the finish, when distance continues, then nothing after the finish is added to the race's time, distance or calories.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "nothing after the finish counts"
- **Arrange:** A finished race.
- **Act:** Advance 60 seconds more at 11 km/h.
- **Assert:** Time, distance and calories are unchanged.

### L2-047 AC4

> Given runners still on the course, when results show, then their times are worked out from their pacing plans and labelled projected.

- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`; Unit test — `frontend/projects/domain/src/racing/finish-time.spec.ts`
- **Test:** "later runners get projected times"
- **Arrange:** A race the runner wins.
- **Act:** Open results.
- **Assert:** Each runner still on the course has a time marked "projected", equal to `timeAt(distance)` of the plan.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A lost scene drops the composed views. Messages and times go on. | [L2-045 AC1](#l2-045-ac1) |
| F2 | A hidden tab that wakes after more than one event shows only the newest of the highest rank. | [L2-045 AC5](#l2-045-ac5), [F2](#f2) |
| F3 | If the full results cannot open, the finish stays and the press can be tried again. | [L2-047 AC2](#l2-047-ac2) |

### F2

> A hidden tab that wakes after more than one event shows only the newest of the highest rank.

- **Traces to:** [L2-045](../../../specs/L2.md#l2-045-moments-of-tension)
- **Proof:** Playwright — `frontend/e2e/specs/racing/build-the-race-moments.spec.ts`
- **Test:** "waking shows the newest important moment only"
- **Arrange:** A race with the page hidden. In the last 4 seconds before it is shown, the runner passes two rivals and completes a kilometre.
- **Act:** Show the page and step the clock by 0.5 seconds for 5 seconds.
- **Assert:** One message shows: the pass of the second rival. The first pass is never shown, and the split does not show beside it.
- **Failure and recovery:** A later pass with the page visible shows as usual for 3 seconds.
