# Acceptance tests: show position and gaps

Each scenario shall fail for the expected reason before the code of
[show position and gaps](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the run screen has no "of 8".

## Test data and page objects

`RunPage`, `Standings`, `CourseMap` and `RaceSetupPage`. Data: race seed 42 with 7 runners, and a hand-made
field with exact speeds in unit tests.

## [L2-043](../../../specs/L2.md#l2-043-position-and-gaps): Position and gaps

### L2-043 AC1

> Given a race, when the run screen shows, then the runner's place and the field size are always visible, for example "3 of 8". Simulated runners and ghosts both count.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "the place is always in view"
- **Arrange:** A race against 6 runners and 1 ghost.
- **Act:** Read the screen at 320 and 1194, with a panel open and closed.
- **Assert:** "n of 8" is visible each time.

### L2-043 AC2

> Given runners ahead and behind, when gaps show, then the nearest one on each side is named with the gap in seconds. The full field also gives it in metres or feet.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "the nearest rivals are named"
- **Arrange:** The race at 2 minutes.
- **Act:** Read both gap tiles, then open the full field.
- **Assert:** Each tile has a name and seconds. The full field adds metres, or feet in imperial units.
- **Failure and recovery:** At the front the tile reads "Leading" with no number.

### L2-043 AC3

> Given a gap in seconds to a runner ahead, when it is worked out, then it is the time since that runner passed the place where the runner is now. For a runner behind it is the time since the runner passed the place where they are now.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/standings.spec.ts`
- **Test:** "gaps are times at the same point"
- **Arrange:** The runner at 10 km/h, one ahead at 12, one behind at 9.
- **Act:** Read the gaps at 60 seconds, then change the runner's speed.
- **Assert:** At 60 seconds the gap ahead is 10.0 s and the gap behind 6.0 s, each within 0.1 s. The change of speed makes no jump.

### L2-043 AC4

> Given places change, when the standings update, then they do so within 1 second and at most once a second.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "places update once a second"
- **Arrange:** A race in which a rival passes.
- **Act:** Run the clock over the pass in steps of 100 ms.
- **Assert:** The new place shows within 1 second, and the text changes at most once a second.

### L2-043 AC5

> Given two runners within 0.5 m, when places are worked out, then the order does not switch back and forth more than once in 3 seconds.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/settled-order.spec.ts`
- **Test:** "close runners do not flicker"
- **Arrange:** Two runners who alternate by 0.2 m each second for a minute.
- **Act:** Settle each second.
- **Assert:** The order changes at most once in any 3 seconds.

### L2-043 AC6

> Given the runner opens the full field, when it shows, then every runner is listed with place and gap, reached in one press and closed in one press, while the main metrics stay visible.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "the full field opens and closes in one press"
- **Arrange:** A race against 11 runners.
- **Act:** Press "Full field", then "Close".
- **Assert:** 12 rows show with place and gap. Pace, place, distance left and "Pause run" stay visible.

## [L2-044](../../../specs/L2.md#l2-044-where-everyone-is): Where everyone is

### L2-044 AC1

> Given a race or free run, when the run screen shows, then a small map or profile of the course marks the runner, the field and the finish.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "everyone is on the map"
- **Arrange:** A race against 3 runners and a ghost.
- **Act:** Read the map's list of marks.
- **Assert:** Marks for the runner, 3 runners, 1 ghost and the finish are present, and they move with the clock.

### L2-044 AC2

> Given the race distance, when the runner advances, then the distance remaining and the lap, where there is more than one, are shown.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "distance left and laps are shown"
- **Arrange:** A 1 km race on the 400 m test lap.
- **Act:** Run past 400 m.
- **Assert:** Distance left falls. The lap marks are named "Lap 2 of 3" and contain no digit on the screen.
- **Failure and recovery:** A race within one lap shows no lap marks.

### L2-044 AC3

> Given a width below 576 CSS pixels, when the run screen shows, then the map is reachable in one press if it does not fit beside the main metrics.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-position-and-gaps.spec.ts`
- **Test:** "a small screen has the map one press away"
- **Arrange:** Widths of 320 and 575.
- **Act:** Press "Map", then "Close".
- **Assert:** The map opens in one press with the marks, and the main metrics stay visible.
