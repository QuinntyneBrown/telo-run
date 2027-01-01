# 050 — Choose music from the run screen

**Status:** Open · **Type:** Slice · **Journey:** J12 · **Effort:** 2 days

## Goal

During a run, one press opens a music panel and a second plays an entry. Repeat and volume are there too, and the run
is not paused.

## Dependencies

- [026 — Play music during a run](026-play-music.md)

## Requirements

- [L2-071](../specs/L2.md#l2-071-music-within-one-or-two-taps) AC2 (choose, repeat, volume), AC3 and AC4 in part

## Design

- The detailed designs under [music](../detailed-designs/music/)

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

- Going back one entry, changing mode and editing the list from the run are not built. The volume has no browser test.
- The browser test was written with the code; a separate failing run was not made.
