# 026 — Play the playlist from YouTube

**Status:** Open · **Type:** Slice · **Journey:** J18 · **Effort:** 2 days

## Goal

The runner accepts YouTube's terms once, plays an entry, pauses, skips and stops, and is told in plain words when a
video cannot play. Music goes on into a run and stops when the runner leaves it.

## Dependencies

- [012 — Play one YouTube entry and report what goes wrong](012-youtube-player-adapter.md)
- [025 — Build the playlist](025-playlist-page.md)

## Requirements

- [L2-071](../specs/L2.md#l2-071-music-within-one-or-two-taps) AC3, AC5 and AC6
- [L2-072](../specs/L2.md#l2-072-when-youtube-cannot-play) AC1 to AC4 and AC6
- [L2-073](../specs/L2.md#l2-073-youtubes-terms) AC1, AC2 and AC5

## Design

- The detailed designs under [music](../detailed-designs/music/)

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

- The browser tests use a stand-in for YouTube's script. The real player is not verified.
- The tests were written with the code; a separate failing run was not made.
- The run screen is not edited, so choosing music from inside a run is not built (L2-071 AC1, AC2 and AC4).
- A repeat control and volume are not built. Steps 2 to 5 and 8 wait for the mocks.
