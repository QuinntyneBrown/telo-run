# 159 — Show the live course behind the run

**Status:** Open · **Type:** Slice · **Journey:** J05 · **Effort:** 3 days

## Goal

The run screen draws the live course and runners behind the numbers, loaded only when a run starts. A device that
cannot draw it runs on the simple view.

## Dependencies

- [003 — Prove the live runners in the browser](003-live-runners-in-the-browser.md), the world it wires in

## Requirements

- [L2-065](../specs/L2.md#l2-065-webgpu-with-webgl2-fallback) and [L2-066](../specs/L2.md#l2-066-simple-view-without-3d) in part
- [L2-089](../specs/L2.md#l2-089-browser-protections): `connect-src` now allows the page's own `blob:` addresses

## Design

- [Render and fall back](../detailed-designs/course/render-and-fall-back/README.md)
- The wiring notes in issue 003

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

- Most browser tests use a stand-in scene. One test draws the real course on this computer's graphics card and was
  seen in screenshots. No tablet, frame rate or two-hour run with the course was measured.
- Quality is always `medium`. A runner cannot choose the simple view, and a lost graphics context is not handled.
- The course is one stretch of 1,120 m that repeats.
- The tests were written with the code; a separate failing run was not made.
- The same change removes two screenshots that an earlier commit had added by mistake.
