# 125 — Build the playlist

**Status:** Open · **Type:** Slice · **Journey:** J17 · **Effort:** 2 days

## Goal

At `/music` the runner adds YouTube links, names, reorders and removes them. Nothing is asked of YouTube.

## Dependencies

- [105 — Accept YouTube links and keep playlist rules](105-youtube-links-and-playlist-rules.md)
- [115 — Keep the profile, weights, playlist, settings and devices](115-repositories.md)

## Requirements

- [L2-069](../specs/L2.md#l2-069-managing-the-playlist) AC1, AC3, AC4, AC5 without playing, AC6 and AC7
- [L2-070](../specs/L2.md#l2-070-accepting-youtube-links) AC1 to AC5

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

- The browser tests were written with the page; a separate failing run was not made.
- Playing, the consent notice and the audio mode are a later issue. Steps 2 to 5 and 8 wait for the mocks.
