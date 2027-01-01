# Acceptance tests: follow weight over time

Each scenario shall fail for the expected reason before the code of
[follow weight over time](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** progress has no "Weight" card.

## Test data and page objects

`ProgressPage`, `SettingsPage`, `HomePage` and `ChartCard`. Data: `weights([80, 1], [79, 4], [78, 7])`.

## [L2-076](../../../specs/L2.md#l2-076-goal-trend-and-total-change): Goal, trend and total change

### L2-076 AC1

> Given progress, when the runner sets a goal weight from 25 to 300 kg, then it shows as a line on the chart with the difference still to go. The goal can be changed or removed.

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`
- **Test:** "a goal is a line and a difference"
- **Arrange:** The three weights.
- **Act:** Set a goal of 74, change it to 75, then remove it. Try 24.
- **Assert:** The chart's table has "Goal 74.0 kg", and "4.0 kg to your goal" shows. The change gives 3.0 kg, and removing clears both. 24 is refused with the range.

### L2-076 AC2

> Given two or more weights, when the total change shows, then it is the newest minus the first, with its sign in words, for example "3.2 kg less since 4 January".

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`; Unit test — `frontend/projects/domain/src/body/weight-summary.spec.ts`
- **Test:** "the total change is in words"
- **Arrange:** First 4 January at 81.2, newest 78.0.
- **Act:** Open progress.
- **Assert:** "3.2 kg less since 4 January" shows. A rise reads "more", and no change reads "The same as on 4 January".

### L2-076 AC3

> Given weights over time, when the trend shows, then each day's trend is the average of the weights of the last 7 days, and is labelled as such.

- **Proof:** Unit test — `frontend/projects/domain/src/body/weight-trend.spec.ts`; Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`
- **Test:** "the trend is a seven-day average"
- **Arrange:** Weights with gaps of 1, 6, 7 and 10 days.
- **Act:** `weightTrend()`.
- **Assert:** Each value is the average of the weights from that day and the 6 before. The chart names it "7-day average".

### L2-076 AC4

> Given weights 80.0, 79.0 and 78.0 kg on days 1, 4 and 7, when day 7 shows, then the trend is 79.0 kg and the total change is 2.0 kg less.

- **Proof:** Unit test — `frontend/projects/domain/src/body/weight-trend.spec.ts`
- **Test:** "the worked example holds"
- **Arrange:** 80.0, 79.0 and 78.0 on days 1, 4 and 7.
- **Act:** Trend and summary on day 7.
- **Assert:** 79.0 kg and 2.0 kg less.

### L2-076 AC5

> Given one weight or none, when the chart shows, then it explains what will appear instead of drawing a trend.

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`
- **Test:** "one weight or none explains the chart"
- **Arrange:** No weight, then one.
- **Act:** Open progress.
- **Assert:** "Add a weight to start your chart", then "Add another weight to see your trend". No line is drawn.

## [L2-077](../../../specs/L2.md#l2-077-kind-words-no-medical-claims): Kind words, no medical claims

### L2-077 AC1

> Given weight or performance goes up, down or stays, when it is described, then the words are neutral and no colour or symbol marks a change as bad.

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`; Documented review — `docs/copy-review.md`
- **Test:** "no change is called good or bad"
- **Arrange:** Logs that go up, down and stay, and runs likewise.
- **Act:** Read the cards' text, and compare the colour and shape of the change in each.
- **Assert:** They are the same but for "less", "more" and "same". A reviewer agrees.

### L2-077 AC2

> Given any text in the app, when it is reviewed, then it makes no claim about health, diagnosis, treatment or safe weight, and shows no body mass index or heart rate zone presented as medical advice.

- **Proof:** Documented review — `docs/copy-review.md`; Playwright — `frontend/e2e/specs/progress/kind-words.spec.ts`
- **Test:** "there is no medical claim"
- **Arrange:** Every screen's text.
- **Act:** Search for the list of words, and a reviewer reads the text.
- **Assert:** No BMI, diagnosis, treatment, safe weight or heart rate zone advice is found.

### L2-077 AC3

> Given a goal weight or a gap in the log, when it shows, then the app neither urges a speed of weight loss nor scolds for days missed.

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`; Documented review — `docs/copy-review.md`
- **Test:** "nothing urges or scolds"
- **Arrange:** A goal and a log with a gap of 30 days.
- **Act:** Open Home and progress.
- **Assert:** No text names a rate, a deadline or missed days.

### L2-077 AC4

> Given settings, when the runner hides weight, then no weight, goal or change shows on Home, progress or results until they show it again.

- **Proof:** Playwright — `frontend/e2e/specs/progress/follow-weight.spec.ts`
- **Test:** "weight can be hidden everywhere"
- **Arrange:** Weights, a goal and a run.
- **Act:** Turn on "Hide weight", then visit Home, progress and results.
- **Assert:** No weight, goal or change shows.
- **Failure and recovery:** Turning it off brings all back.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | With fewer than two weights the chart explains what will appear. | [L2-076 AC5](#l2-076-ac5) |
| F2 | A goal outside the range names it at the field. | [L2-076 AC1](#l2-076-ac1) |
| F3 | A chart that fails to draw leaves its table and sentence. | [L2-081 AC1](../chart-progress/acceptance-tests.md#l2-081-ac1) |
