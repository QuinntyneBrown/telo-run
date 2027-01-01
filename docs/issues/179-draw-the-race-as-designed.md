# 179 — Draw the race as designed

**Status:** Open · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days

## Goal

The countdown, the race, a pause and the finish look like the approved design, without any treadmill setting.

## Dependencies

- [178 — Race on your own steps](178-race-on-your-own-steps.md)

## Requirements

- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) — visual parity with the design
- [L2-027](../specs/L2.md#l2-027-the-source-of-every-metric) — the source of every metric
- [L2-115](../specs/L2.md#l2-115-the-runners-own-steps-move-them) — the runner's own steps move them

## Design

- [Mocks](../mocks/README.md): countdown, run and finish
- [Design system](../design-system/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — L2-027 AC1 and L2-107 AC2
- [x] 2. Journeys updated at start — N/A, no step of a journey changes
- [ ] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI) — changed in issue 178
- [x] 5. Design system updated (UI) — N/A, used as it is
- [x] 6. Detailed design written — N/A, only the look changes
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

The app now loads the design system's own stylesheet, `docs/design-system/assets/components.css`, in place of a copy of its look.

`e2e/specs/quality/match-the-design.spec.ts` puts the app's numbers and runners in the mock and compares everything below the
line. It failed first, because the app had no such band. Now 0 pixels differ in 51 comparisons:

| What | Sizes |
| --- | --- |
| Countdown, race, pause, resume and finish by day | 1280 × 800, 1920 × 1080, 768 × 1024, 360 × 800, 844 × 390 |
| Countdown, race, pause and finish by night | 1280 × 800, 360 × 800 |
| Race and finish in miles; countdown and run of a free run | 1280 × 800, 360 × 800 |
| Run, pause and finish alone; countdown against an earlier run; its final stretch | 1280 × 800, 360 × 800 |

Issue [180](180-say-who-you-pass.md) added the message of a pass, the message of a pause, a split and the whole field. Each
has 0 differing pixels at the five sizes by day.

Step 8 stays open for the course picture (L2-114 AC5), the other messages over it, and the panels for sources, music and the
finish's details. The camera button is missing because
the app has no camera choice yet. Other pages belong to their own issues.

A saved run's results still said "Speed: entered by you." They now say that distance and pace are estimated from the band's
steps and the stride.
