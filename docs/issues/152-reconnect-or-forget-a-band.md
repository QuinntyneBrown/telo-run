# 152 — Reconnect or forget a remembered band

**Status:** Open · **Type:** Slice · **Journey:** J33 · **Effort:** 1 day

## Goal

A band connected once is offered again by name, reconnects in one press without the chooser, and can be forgotten.

## Dependencies

- [132 — Connect a real band or monitor from the band page](132-connect-a-real-band.md)

## Requirements

- [L2-007](../specs/L2.md#l2-007-remembered-devices)

## Design

- The detailed designs under [band](../detailed-designs/band/)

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

- Bands only, not standard monitors. Tested with a stand-in browser; few browsers list permitted devices today.
- The browser test was written with the code; a separate failing run was not made.
