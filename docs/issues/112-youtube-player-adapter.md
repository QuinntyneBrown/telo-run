# 112 — Play one YouTube entry and report what goes wrong

**Status:** Completed · **Type:** Slice · **Journey:** J31 · **Effort:** 2 days

## Goal

The YouTube player behind the music interface: one player on the privacy host, its failures turned into kinds, and
the repeat and one-round rules.

## Dependencies

- [105 — Accept YouTube links and keep playlist rules](105-youtube-links-and-playlist-rules.md)

## Requirements

- [L2-071](../specs/L2.md#l2-071-music-within-one-or-two-taps) AC3 — what follows an entry
- [L2-072](../specs/L2.md#l2-072-when-youtube-cannot-play) AC1 to AC5 — the failures behind the messages
- [L2-073](../specs/L2.md#l2-073-youtubes-terms) AC2 and AC5 — privacy host and one player

## Design

- [Handle YouTube's limits](../detailed-designs/music/handle-youtubes-limits/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: the music screen belongs to a later issue
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The script loader, consent notice and content security policy belong to the screen's issue.
