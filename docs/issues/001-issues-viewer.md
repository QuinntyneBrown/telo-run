# 001 — Browse issues in a local viewer

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1 day

## Goal

A contributor runs one command and browses every epic and issue in `docs/issues/` in a browser, with
its details, dependencies, status and completion.

## Dependencies

- None

## Requirements

This is a development tool, so its acceptance criteria are here and not in the product
requirements.

- **AC1 Launch:** `npm run issues` serves the viewer at `http://127.0.0.1:4321`. `PORT` changes the
  port and Ctrl+C stops it, even while a browser tab is open.
- **AC2 Empty state:** with no numbered issues, the viewer says so and explains how to add the first.
- **AC3 Detail:** choosing an issue shows its Markdown safely, and links to other documents in
  `docs/` open in place with a way back.
- **AC4 Dependencies:** links to other issues show their status. An open issue with an unfinished or
  missing dependency shows what blocks it, until that dependency is completed.
- **AC5 Status:** each issue shows its status, and the list filters by status, type and text.
- **AC6 Completion:** each issue shows its checklist progress. The totals count slices, not epics.
- **AC7 Live and resilient:** saved changes appear without a reload. When the API fails, the viewer
  explains it and can read a chosen folder; a reload recovers. A missing document can be left.
- **AC8 Contained:** the server is read only, listens on this computer only and serves no file
  outside the viewer and `docs/`.

## Design

- Reuses the viewer bundled with the `creating-issues-viewer` skill, from
  [bozza](https://github.com/QuinntyneBrown/bozza).

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. N/A — a development tool, not product behaviour; criteria are above
- [x] 2. N/A — it is not part of a runner journey
- [x] 3. N/A — it reuses the bundled interface and is never seen by runners
- [x] 4. N/A — same reason as step 3
- [x] 5. N/A — the viewer carries its own tokens, separate from the product's
- [x] 6. N/A — the skill defines the design and no new structure is added
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. This issue's status updated; pushed to `main`

## Notes

Tests, run with `npm test`:

| Criterion | Test file in `tools/issues-viewer/tests/` |
| --- | --- |
| AC1 | `server.test.mjs` |
| AC2 | `issues-viewer.spec.mjs`, `server.test.mjs` |
| AC3 | `issues-viewer.spec.mjs` |
| AC4, AC5, AC6 | `issues-viewer.spec.mjs`, with the API's details checked in `server.test.mjs` |
| AC7 | `issues-viewer.spec.mjs` |
| AC8 | `server.test.mjs` |

- AC1 and AC8 are about the server, so they are not browser tests.
- The browser tests start no server and mock every API call. Sample issues are kept in the test
  code, and the server tests write them only to a temporary folder.
- Changes from the bundled viewer: Telo Run name and own styles, linked issue statuses, blocked
  issues, a clearer empty state, no hang on a heading with no text, and a clean stop while a tab is
  open. The skill's bundled copy does not have them, so do not copy it over this one.
