# 156 — Say when the band was lost, and open music with M

**Status:** Open · **Type:** Slice · **Journey:** J12 · **Effort:** 1 day

## Goal

Results say in one sentence when heart rate was lost or came from several sources. M opens and closes the music panel in
a run, and the music bar's button reads "Stop music" so that it cannot be read as stopping the belt.

## Dependencies

- [150 — Choose music from the run screen](150-choose-music-from-the-run.md)

## Requirements

- [L2-048](../specs/L2.md#l2-048-results) AC4
- [L2-100](../specs/L2.md#l2-100-touch-and-keyboard) AC2
- [L2-016](../specs/L2.md#l2-016-no-treadmill-connection-or-control) AC2

## Design

- The detailed designs under [racing](../detailed-designs/racing/) and [music](../detailed-designs/music/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journey's share does not change
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The tests were written with the code; a separate failing run was not made.
- The sentence on the results has a unit test and no browser test.
