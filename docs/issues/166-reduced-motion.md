# 166 — Run with reduced motion

**Status:** Open · **Type:** Slice · **Journey:** J36 · **Effort:** 1 day

## Goal

A runner who asks for less motion, on the device or in settings, gets a steady course and loses no information.

## Dependencies

- [159 — Draw the live course behind the run](159-show-the-live-course-in-the-run.md)

## Requirements

- [L2-104](../specs/L2.md#l2-104-reduced-motion)

## Design

- [Course rendering and fallback](../detailed-designs/course/render-and-fall-back/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. The affected journeys are updated
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests failed for the expected reason, then passed; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The app has no decorative movement and nothing that flashes. The steady camera is the course library's own.
- The tests use a stand-in scene, so they show that the choice reaches the course, not how the camera moves.
