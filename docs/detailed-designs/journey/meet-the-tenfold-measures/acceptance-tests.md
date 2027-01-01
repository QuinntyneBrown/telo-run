# Acceptance tests: meet the tenfold measures

Each scenario shall fail for the expected reason before the code of
[meet the tenfold measures](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `tenfold.check.mjs` finds no moving figure, or a figure height below 8
%.

## Test data and page objects

`HomePage`, `RunPage` and `RunNumbers`, on the `published` project. The real course files are served
from the build. Data: empty storage, then one `aRun()`.

## [L2-004](../../../specs/L2.md#l2-004-quicker-and-clearer-than-the-nearest-app): Quicker and clearer than the nearest app

### L2-004 AC1

> Given an empty cache, when a new runner starts a run, then at most 39 MB has been transferred when the runner's figure first moves.

- **Proof:** Build check — `frontend/tools/checks/tenfold.check.mjs`
- **Test:** "data before the first movement"
- **Arrange:** Published build, empty cache, network log on.
- **Act:** Set a speed, press Start and wait for first movement.
- **Assert:** The sum of `encodedDataLength` is at most 39 MB.

### L2-004 AC2

> Given an empty profile, when a new runner starts a run, then one input, the console speed, and one screen come before it.

- **Proof:** Playwright — `frontend/e2e/specs/journey/meet-the-tenfold-measures.spec.ts`
- **Test:** "one input and one screen before a run"
- **Arrange:** Empty storage.
- **Act:** Set the speed and press Start, recording each address and each field filled.
- **Assert:** One address, `/`, came before `/run`, and one field was used.

### L2-004 AC3

> Given a 50 Mbps network, when a new runner opens the app and starts at once, then the figure moves within 45 seconds of opening, countdown included, as the median of 10 tries.

- **Proof:** Build check — `frontend/tools/checks/tenfold.check.mjs`
- **Test:** "first movement within 45 seconds"
- **Arrange:** Network limited to 50 Mbps, empty cache for each try.
- **Act:** Repeat 10 tries from navigation to first movement, countdown included.
- **Assert:** The median is at most 45 seconds.
- **Failure and recovery:** A try with no movement in 120 seconds fails the check and saves a trace.

### L2-004 AC4

> Given one stored run, when the runner opens the app, then one press begins the countdown.

- **Proof:** Playwright — `frontend/e2e/specs/journey/meet-the-tenfold-measures.spec.ts`
- **Test:** "one press runs again"
- **Arrange:** `aRun()` and a stored last race.
- **Act:** Press Start once.
- **Assert:** The countdown is visible.

### L2-004 AC5

> Given a race, when the digits of place, gap, pace and distance left are measured, then each is at least 8 % of the viewport's height.

- **Proof:** Playwright — `frontend/e2e/specs/journey/meet-the-tenfold-measures.spec.ts`
- **Test:** "key figures are large"
- **Arrange:** A race of 5 km under way at 1194 × 834.
- **Act:** Measure the drawn digit height of place, both gaps, pace and distance left with `run.metric(name).digitHeight()`.
- **Assert:** Each is at least 66.7 CSS pixels.

### L2-004 AC6

> Given a race of 5 km, when the numbers on the run screen are counted at the start, middle and finish, then there are at most 5, not counting labels on controls.

- **Proof:** Playwright — `frontend/e2e/specs/journey/meet-the-tenfold-measures.spec.ts`
- **Test:** "at most five numbers in a race"
- **Arrange:** A 5 km race with a connected simulated band.
- **Act:** Count with `RunNumbers` at 10 s, 2.5 km and 4.95 km.
- **Assert:** Each count is at most 5.
- **Failure and recovery:** The count holds while a pass message with a number is shown.

### L2-004 AC7

> Given the seven results, when the index is worked out as the benchmark defines it, then it is at least 10 and no single ratio is below 4.

- **Proof:** Build check — `frontend/tools/checks/tenfold.check.mjs`
- **Test:** "the index is at least ten"
- **Arrange:** The seven values of this run.
- **Act:** `tenfoldIndex(values, baseline)`.
- **Assert:** The index is at least 10 and the lowest ratio at least 4. A saved example with targets exactly met returns 10.2.

### L2-004 AC8

> Given a design review, when a reviewer who did not make the design scores the app with the benchmark's rubric, then it has at least 90 of 100 and no line below 80 % of its points.

- **Proof:** Documented review — `docs/research/tenfold-review.md`
- **Test:** "an independent reviewer scores the design"
- **Arrange:** The published build and the benchmark's rubric.
- **Act:** A reviewer who did not make the design scores each line with a reason.
- **Assert:** The total is at least 90 of 100 and no line is below 80 %.
- **Failure and recovery:** A miss opens an issue and a new review.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A measure that cannot be taken fails the check and names the step reached. It never counts as met. | [L2-004 AC3](#l2-004-ac3), [F1](#f1) |
| F2 | One slow try does not decide the time measure: the median of 10 tries does. All ten are printed. | [L2-004 AC3](#l2-004-ac3) |
| F3 | A rubric line below 80 % of its points becomes a numbered issue, and the review is repeated. | [L2-004 AC8](#l2-004-ac8) |

### F1

> A measure that cannot be taken fails the check and names the step reached. It never counts as met.

- **Traces to:** [L2-004](../../../specs/L2.md#l2-004-quicker-and-clearer-than-the-nearest-app)
- **Proof:** Build check — `frontend/tools/checks/tenfold.check.mjs`
- **Test:** "a measure that cannot be taken fails by name"
- **Arrange:** An example build whose Start button does nothing.
- **Act:** Run the check.
- **Assert:** It exits with an error that names the countdown as the step not reached. The measure reads "not taken", and no index is printed.
- **Failure and recovery:** With the published build the same check gives seven values and an index.
