# 060 — Choose the simple view and the course quality

**Status:** Open · **Type:** Slice · **Journey:** J27 · **Effort:** 1 day

## Goal

Settings offer the live course or the simple view, and four course qualities. When the course cannot be drawn, the run
says so in one sentence and offers to try again.

## Dependencies

- [059 — Show the live course behind the run](059-show-the-live-course-in-the-run.md)

## Requirements

- [L2-066](../specs/L2.md#l2-066-simple-view-without-3d) AC2 and AC3
- [L2-067](../specs/L2.md#l2-067-60-fps-with-quality-tiers) AC1 in part

## Design

- [Render and fall back](../detailed-designs/course/render-and-fall-back/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Automatic quality, the default that L2-067 asks for, is not built. The default is medium.
- The simple view is the course line. It shows no elevation.
- The tests were written with the code; a separate failing run was not made.
