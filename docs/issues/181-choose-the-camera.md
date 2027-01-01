# 181 — Choose the camera in a race

**Status:** Open · **Type:** Slice · **Journey:** J38 · **Effort:** 2 days

## Goal

A button over the course lets the runner hold one camera, or leave the choice to the app.

## Dependencies

- [179 — Draw the race as designed](179-draw-the-race-as-designed.md)

## Requirements

- [L2-059](../specs/L2.md#l2-059-cinematic-camera) — cinematic camera
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) — visual parity with the design

## Design

- [Move the camera](../detailed-designs/course/move-the-camera/README.md)
- [Mocks](../mocks/README.md): the camera panel and the held cameras of the run

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Left from issue 179, whose comparisons take the camera button out of the mock. Put it back in `match-the-design.spec.ts` here.
