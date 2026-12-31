# Telo Run issues

Work is tracked as numbered Markdown files in this folder, not as GitHub Issues.

## Create an issue

Copy [TEMPLATE.md](TEMPLATE.md) to `NNN-short-slug.md`. Start at `001`, use the next number in
sequence and never reuse one. Then add the issue to the [index](#index).

Use the same number in the first heading, and keep the details on one line, separated by ` · `:

```markdown
# 001 — Title

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days
```

| Field | Values |
| --- | --- |
| Status | `Open` or `Completed` |
| Type | `Slice`, or `Epic` for an issue that tracks others |
| Journey | A code such as `J01` from `docs/journeys.md` (planned), or `n/a` |
| Effort | Working days. Split a slice larger than three days |

- **Dependencies:** under `## Dependencies`, link each issue that must be completed first, for
  example `- [001 — Title](001-short-slug.md)`. Write `- None` when there are none.
- **Progress:** mark checklist items with `- [ ]` or `- [x]`. An epic lists its slices as a checklist
  of links in place of the definition of done.
- **Completion:** follow the [definition of done](../definition-of-done.md), then set the status to
  `Completed`.

## Index

- [001 — Browse issues in a local viewer](001-issues-viewer.md)
