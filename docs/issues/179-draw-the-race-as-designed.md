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

Each number of a race now says its own source when it is pressed. "More about this run" holds the numbers that do not fit and
ends a run without a pause first. The question before the end, the message of a lost band, with "Stop trying", and of no band,
with "Connect", are as designed. By day at the five sizes 0 pixels differ in the source of pace and of heart rate, the panel
without what the app lacks, standing still, the lost band and no band, and in the question at four sizes: 34 comparisons.

The question after a short run is as designed too, at the same four sizes: 4 comparisons. By night all of these, and the
messages, split and field of issue 180, have 0 differing pixels at 1280 × 800 and 360 × 800: 24 comparisons. A panel's shade at
its foot was the day's own by night. That is mended.

The messages for a screen that may sleep and for full storage have 0 differing pixels at the five sizes by day and two by night:
14 comparisons.

Step 8 stays open for:

- the course picture behind the run (L2-114 AC5), which waits for its review in
  [003](003-live-runners-in-the-browser.md) and [006](006-live-course-in-a-race.md)
- the two questions on a sideways phone, where 36 and 65 pixels at the edges of an icon and buttons are smoothed differently

Other parts of these screens have issues of their own: the camera button ([181](181-choose-the-camera.md)), the course map and the
climb ([182](182-map-and-climb-in-more.md)), the music panel and its messages
([150](150-choose-music-from-the-run.md)) and the finish's details, which the design shows as the results page
([144](144-fuller-results.md)). No message for a low battery shows in a run yet.

A saved run's results still said "Speed: entered by you." They now say that distance and pace are estimated from the band's
steps and the stride.
