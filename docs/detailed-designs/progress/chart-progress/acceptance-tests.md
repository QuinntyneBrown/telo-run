# Acceptance tests: chart progress

Each scenario shall fail for the expected reason before the code of
[chart progress](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/progress` has no chart.

## Test data and page objects

`ProgressPage` and `ChartCard`. Data: 5 km in 30:00 and 10 km in 50:00 in one week, 6 months of runs with gaps,
real and simulated heart rates, and weights.

## [L2-079](../../../specs/L2.md#l2-079-performance-over-time): Performance over time

### L2-079 AC1

> Given stored runs, when progress opens, then charts show distance, time, average pace, calories and average heart rate over the last 4 weeks, 3 months, year or all time.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "five metrics over four ranges"
- **Arrange:** 14 months of runs.
- **Act:** Choose 4 weeks, 3 months, year and all time.
- **Assert:** Distance, time, average pace, calories and average heart rate each have a chart, and the tables' first dates fit the range.

### L2-079 AC2

> Given a week or month with several runs, when totals are drawn, then distance, time and calories are sums, and pace is total time divided by total distance, not an average of averages.

- **Proof:** Unit test — `frontend/projects/domain/src/progress/progress-series.spec.ts`
- **Test:** "pace is not an average of averages"
- **Arrange:** The two runs in one week.
- **Act:** Build distance, time, calories and pace.
- **Assert:** Sums are right and pace is 320 seconds a km, not 330.

### L2-079 AC3

> Given runs of 5 km in 30:00 and 10 km in 50:00 in one week, when the week shows, then it reads 15.0 km, 1:20:00 and 5:20 per km.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`; Unit test — `frontend/projects/domain/src/progress/progress-series.spec.ts`
- **Test:** "the worked week reads right"
- **Arrange:** The same runs.
- **Act:** Open 3 months as a table.
- **Assert:** The week reads 15.0 km, 1:20:00 and 5:20 per km.

### L2-079 AC4

> Given weight and performance, when progress opens, then both show together on the same time axis, each with its own labelled scale.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "weight and running share a time axis"
- **Arrange:** Runs and weights.
- **Act:** Open progress.
- **Assert:** Both charts show one above the other with the same dates, and each has its own labelled scale.

### L2-079 AC5

> Given a metric was missing in a run, when it is drawn, then there is a gap, never a zero.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`; Unit test — `frontend/projects/domain/src/progress/progress-series.spec.ts`
- **Test:** "a missing value is a gap"
- **Arrange:** A week without heart rate.
- **Act:** Open the heart rate table.
- **Assert:** The week reads "—", and its line is broken there.

### L2-079 AC6

> Given runs with simulated heart rate, when real heart rate exists, then simulated values are left out of heart rate charts unless the runner includes them. With only simulated values they are shown, labelled.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "simulated heart rate stays out"
- **Arrange:** Real and simulated runs, then only simulated ones.
- **Act:** Open the heart rate chart and turn on "Include simulated".
- **Assert:** Real values alone show at first. Included ones are marked "Simulated". With only simulated runs they show at once, marked.

### L2-079 AC7

> Given a pace chart, when it is drawn, then faster is higher and the axis says so.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "faster is higher"
- **Arrange:** Two weeks at 6:00 and 5:00 per km.
- **Act:** Read the chart.
- **Assert:** The 5:00 point is above the 6:00 one, and the axis says "Faster" at the top.

## [L2-081](../../../specs/L2.md#l2-081-charts-everyone-can-read): Charts everyone can read

### L2-081 AC1

> Given any chart, when it shows, then its data is also available as a table in one press, and a sentence sums it up.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "every chart is a table and a sentence"
- **Arrange:** Each chart on progress and results.
- **Act:** Press "Show as table".
- **Assert:** One press gives a table with a caption and headers. A sentence stands above each chart.
- **Failure and recovery:** With the chart component failing, the sentence and table still show.

### L2-081 AC2

> Given any chart, when it is read by keyboard, then each point's date and value can be reached and is announced.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "every point can be read by keyboard"
- **Arrange:** The distance chart.
- **Act:** Focus it and press the right arrow to the end.
- **Assert:** Each press announces a date and a value, and focus stays visible.

### L2-081 AC3

> Given lines or bars that differ in meaning, when they are drawn, then shape, pattern or direct labels tell them apart as well as colour.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "shapes tell lines apart"
- **Arrange:** A chart with weight, trend and goal, and one with simulated points.
- **Act:** Read the marker of each series.
- **Assert:** Each has its own shape or pattern and a direct label, also in forced colours.

### L2-081 AC4

> Given a width of 320 CSS pixels, when charts show, then labels do not overlap and the page does not scroll sideways.

- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "charts fit a small phone"
- **Arrange:** Width of 320.
- **Act:** Open progress and results.
- **Assert:** No two label boxes overlap, and the page's width equals the viewport's.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | No data in a range says so and offers "All time". | [F1](#f1) |
| F2 | A chart that cannot be drawn leaves the sentence and the table, which do not depend on it. | [L2-081 AC1](#l2-081-ac1) |
| F3 | A run with a missing metric leaves a gap in that chart only. | [L2-079 AC5](#l2-079-ac5) |

### F1

> No data in a range says so and offers "All time".

- **Traces to:** [L2-079](../../../specs/L2.md#l2-079-performance-over-time)
- **Proof:** Playwright — `frontend/e2e/specs/progress/chart-progress.spec.ts`
- **Test:** "an empty range leads to one with runs"
- **Arrange:** One run, 6 months ago.
- **Act:** Open progress and choose 4 weeks.
- **Assert:** Each chart says that there are no runs in these 4 weeks and offers "All time". No empty axis and no 0 show.
- **Failure and recovery:** Press "All time". The run shows in each chart's table.
