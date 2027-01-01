# 182 — Show the course map and the climb in a race

**Status:** Open · **Type:** Slice · **Journey:** J27 · **Effort:** 2 days

## Goal

"More about this run" opens a map of the course and says how far the runner has climbed on it.

## Dependencies

- [179 — Draw the race as designed](179-draw-the-race-as-designed.md)

## Requirements

- [L2-066](../specs/L2.md#l2-066-simple-view-without-3d) — simple view without 3D
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) — visual parity with the design

## Design

- [Mocks](../mocks/README.md): more about this run, and the simple view of the run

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

Left from issue 179, whose comparisons take "Course map" and "Climbed on course" out of the mock. The climb is that of the course, never
of a treadmill.
