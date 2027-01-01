# 002 — Start a race from Home and finish it

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

From a clean checkout, one command starts the app. A new runner presses one button on Home, races seven simulated
runners over 5 km at the speed they set, and sees their place and time at the finish.

## Dependencies

- None

## Requirements

Only the criteria listed here belong to this issue. Later issues take the rest.

- [L2-107](../specs/L2.md#l2-107-angular-workspace-and-code-style) and
  [L2-108](../specs/L2.md#l2-108-from-a-clean-checkout) — workspace, and start from a clean checkout
- [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost) AC1 and AC2 — one press starts the first run
- [L2-010](../specs/L2.md#l2-010-setting-the-console-speed-by-hand) and
  [L2-011](../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed) — speed by hand, pace and distance
- [L2-032](../specs/L2.md#l2-032-starting-a-run), [L2-033](../specs/L2.md#l2-033-pausing-and-resuming) and
  [L2-034](../specs/L2.md#l2-034-ending-a-run) — start, pause, resume and end
- [L2-029](../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) — calories from speed, incline and weight
- [L2-037](../specs/L2.md#l2-037-levels-of-the-field), [L2-038](../specs/L2.md#l2-038-believable-pacing) and
  [L2-043](../specs/L2.md#l2-043-position-and-gaps) — the field, its pacing, places and gaps
- [L2-046](../specs/L2.md#l2-046-race-start) AC1 and [L2-047](../specs/L2.md#l2-047-race-finish) — moving start and finish
- [L2-024](../specs/L2.md#l2-024-simulated-band) — simulated band behind the band interface

## Design

- [Structure the workspace](../detailed-designs/platform/structure-the-workspace/README.md)
- [Start, pause and end a run](../detailed-designs/run/start-pause-and-end/README.md)
- [Set speed and incline](../detailed-designs/run/set-speed-and-incline/README.md)
- [Estimate calories](../detailed-designs/metrics/estimate-calories/README.md)
- [Race a simulated field](../detailed-designs/racing/race-a-simulated-field/README.md)
- [Show position and gaps](../detailed-designs/racing/show-position-and-gaps/README.md)
- [Build the race moments](../detailed-designs/racing/build-the-race-moments/README.md)
- [Simulate a band](../detailed-designs/band/simulate-a-band/README.md)
- [Start from Home](../detailed-designs/journey/start-from-home/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — statuses only. No criterion changed
- [x] 2. Journeys updated at start — no journey changed. Only their completion did
- [ ] 3. Magic Patterns design confirmed (UI) — N/A here: the owner asked for the plain layout of round 1 while the design is locked
- [ ] 4. HTML mocks match the design (UI) — N/A here: the mocks are being written in another step
- [ ] 5. Design system updated (UI) — N/A here: `tokens.scss` holds first values until the design system replaces them
- [x] 6. Detailed design written — engine, race frame, band and course scene interfaces updated before their code
- [x] 7. Acceptance tests written and failing, then passing; all required checks green — see [Evidence](#evidence)
- [ ] 8. Design, mock and app have zero differing pixels (UI) — N/A here: there is no mock to compare. The issues that follow match it
- [ ] 9. Statuses, journeys and this issue's status updated; pushed to `main` — pushed, but criteria under
  [What is left](#what-is-left) are not met, so the issue stays open

## For the planning step

### Treat as done

- The workspace, its rules as checks, `npm start` and `npm test` ([L2-107](../specs/L2.md#l2-107-angular-workspace-and-code-style)).
- `RunEngine`: countdown, speed by hand, distance, running and paused time, pace, pause, resume, end, and a finish to 0.1 second.
- Calories from speed, incline, weight and heart rate, as calculation only. No screen asks for a weight.
- The field: levels, seeded pacing, places, gaps, the moving start and projected times
  ([L2-038](../specs/L2.md#l2-038-believable-pacing)).
- The band interface and the simulated band, always labelled ([L2-024](../specs/L2.md#l2-024-simulated-band)).
- A plain path in the browser: Home, countdown, race, pause, end, finish, details, run again, and the band screen.
- What the course needs from a run: `RaceFrame` and `FigureState` in `domain`, and `CourseScene` in `api`
  ([architecture](../detailed-designs/architecture.md)). No code draws them yet but the plain line.

### What is left

These belong to requirements listed above, and are not met:

- Presets that remember their speed, miles, asking for a speed of 0, and the note that the speed must match the console
  ([L2-010](../specs/L2.md#l2-010-setting-the-console-speed-by-hand) AC3, AC7, AC8).
- The source of pace and distance on request ([L2-011](../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed) AC5).
- The action to add a weight ([L2-029](../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) AC5).
- Storing runs, the question about a short run, and ending without pausing first
  ([L2-034](../specs/L2.md#l2-034-ending-a-run) AC1 to AC4).
- Race setup with levels ([L2-037](../specs/L2.md#l2-037-levels-of-the-field) AC1, AC2).
- "Race this run" with a ghost. The finish offers "Run again" instead
  ([L2-047](../specs/L2.md#l2-047-race-finish) AC2).
- The course picture on Home and the live course behind a run.
- Serving the build over HTTPS ([L2-108](../specs/L2.md#l2-108-from-a-clean-checkout) AC3), and tests in WebKit and Firefox.
- The look: every screen here is plain and has to be matched to the locked design.

The engine accepts an incline and a free run, but no screen offers them. The completion in
[docs/journeys.md](../journeys.md) is judged from what is proved here. [docs/estimates/](../estimates/README.md) was left alone and still
says 0%.

## Evidence

Each row failed first because the behaviour did not exist. The commands are `npm test` and `npm run e2e` in `frontend/`.
Paths are under `frontend/`.

| Criteria | Test | First | Then |
| --- | --- | --- | --- |
| L2-107, L2-108 AC1 and AC2 | `tools/checks/*.check.mjs`, `tools/checks/long/clean-checkout.check.mjs` | 8 failed: no workspace, records or guide | 15 and 3 passed |
| L2-002 AC5 | `e2e/specs/journey/not-found.spec.ts` | no heading | passed |
| L2-001 AC1, AC2; L2-015 AC1 | `e2e/specs/journey/start-from-home.spec.ts` | no start buttons; later, the notice left out the safety key's last word | passed |
| L2-010, L2-011, L2-015 AC2, L2-026 AC4 | `e2e/specs/run/set-speed-and-incline.spec.ts`, `projects/domain/src/run/` and `metrics/` | 9 of 10 unit tests, all browser tests | passed |
| L2-032, L2-033, L2-034 | `e2e/specs/run/start-pause-and-end.spec.ts`, `projects/domain/src/run/`, `projects/run/src/app/session/` | engine and browser tests failed | passed |
| L2-029 | `projects/domain/src/calories/`, `racing/build-the-race-moments.spec.ts` for the dash | 16 of 26 | passed |
| L2-037 AC3 and AC4, L2-038 | `projects/domain/src/racing/` | 17 | passed |
| L2-043, L2-044, L2-098 | `e2e/specs/racing/show-position-and-gaps.spec.ts`, `projects/domain/src/racing/` | no place; later, the layout did not fit 320 and 667 pixels; then 5 tests read "0.0 sParisa" and "—Sora" with no space | passed |
| L2-046 AC1, L2-047 | `e2e/specs/racing/build-the-race-moments.spec.ts` | no start | passed |
| L2-014, L2-022, L2-024, L2-025 | `e2e/specs/band/simulate-a-band.spec.ts`, `projects/domain/src/simulated-band/`, `projects/infrastructure/src/bluetooth/` | no band screen; 15 unit tests | passed |
| L2-101 AC1 | `e2e/specs/quality/include-every-runner.spec.ts` | no band screen | passed |

- **Not in a browser:** formulas, pacing and the order of places are exact numbers, where a browser adds nothing. Workspace rules are
  checks on files.
- **Written with its code:** `HoldRepeat`, `RunSession` and `nextRival` have unit tests that were not seen failing by themselves. The browser
  tests of the same behaviour were.
- **Failure and recovery:** the run screen does not load and then does; the band drops out and returns; a start is cancelled; a question is
  dismissed; an unknown address leads Home.
- **Regression:** 36 browser tests, 115 unit tests and 15 rule checks pass, with the 22 tests of the issues viewer. Two runs in a row
  of the browser tests passed.
- **Measured once, not enforced:** more than 90 % of branches in `domain` are covered, and all JavaScript together is about 89 kB compressed.
- **In the history:** commit `68238e2` has one failing browser test, about missing spaces in the gap to the next runner. Commit
  `65a63c7` put the space between the number and "s" only, and its test accepted no space before the name, so the screen and the
  button's accessible name still read "6.9 sXia ahead". A later commit of this issue adds that space, for a gap in seconds and for the
  dash, and its tests require it.

## Notes

- The owner said "Design is done" and "start building now" on 1 January 2027, while the design is being locked and the mocks are
  written. The screens here use the plain layout of [round 1](../designs.md#round-1-the-current-design).
- The 3D course and runners belong to another step, which works in `frontend/projects/world/`. This issue does not edit it.
- There is no treadmill connection.
