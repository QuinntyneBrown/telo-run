# 180 — Say who you pass and who passes you

**Status:** Open · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

A race tells you, in a few words, when you pass a runner, when one passes you, how each kilometre went and when the final
stretch begins.

## Dependencies

- [178 — Race on your own steps](178-race-on-your-own-steps.md)
- [179 — Draw the race as designed](179-draw-the-race-as-designed.md)

## Requirements

- [L2-045](../specs/L2.md#l2-045-moments-of-tension) — moments of tension
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) — visual parity with the design

## Design

- [Build the race moments](../detailed-designs/racing/build-the-race-moments/README.md)
- [Mocks](../mocks/README.md): messages during a run, the whole field and a run at a split

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A, L2-045 already asks for this
- [x] 2. Journeys updated at start — N/A, J04 already has these steps
- [ ] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI) — used as they are
- [x] 5. Design system updated (UI) — N/A, used as it is
- [x] 6. Detailed design written — updated to the one class that was built
- [x] 7. Acceptance tests written; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

`e2e/specs/racing/build-the-race-moments.spec.ts` runs a race at 16 km/h from last place: runners are passed and each is named
for 3 seconds. Slowed to 3 km/h, they pass again and are named. `race-moments.spec.ts` covers the rules without a browser. The
tests were written with the code and were not seen to fail first.

`e2e/specs/quality/match-the-design.spec.ts` finds 0 differing pixels in the pass message, the pause message, the split and the
whole field, by day at 1280 × 800, 1920 × 1080, 768 × 1024, 360 × 800 and 844 × 390: 20 comparisons. The course picture behind
them is left out.

By night, at 1280 × 800 and 360 × 800, the same four have 0 differing pixels: 8 comparisons, counted in issue 179. A browser test
now follows a runner closely and sees the gap marked after 10 seconds.

Still open: the mark over the finish arch in the final stretch. Its place depends on the course picture.
