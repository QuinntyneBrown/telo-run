# 143 — Use letter shortcuts, and copy the problem log

**Status:** Open · **Type:** Slice · **Journey:** J25 · **Effort:** 1 day

## Goal

During a run P pauses and resumes, M goes to the music controls and Escape closes the field. The letters can be turned
off, help lists every key, and the problem log can be copied.

## Dependencies

- [127 — Keep a problem log](127-problem-log.md)

## Requirements

- [L2-100](../specs/L2.md#l2-100-touch-and-keyboard) AC2 to AC5

## Design

- The detailed designs under [detailed-designs](../detailed-designs/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- M moves to the music controls only when music is there. It does not start music.
- Copying the log and the M key have no browser test.
- The browser tests were written with the code; a separate failing run was not made.
