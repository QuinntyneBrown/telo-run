# 148 — Name new bests, heart rate and sources on results

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 1 day

## Goal

Results name each distance done faster than ever before, give average and highest heart rate with their source, and say
where speed and distance came from.

## Dependencies

- [144 — Show splits, and race the run just finished](144-fuller-results.md)

## Requirements

- [L2-048](../specs/L2.md#l2-048-results) AC1 (heart rate and sources) and AC2

## Design

- The detailed designs under [racing](../detailed-designs/racing/)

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

- A run that lost the band is not yet said in a sentence (AC4).
