// Sample issues, shared by the server tests and the browser specs. They live here, never in
// docs/issues/. The server tests prove that the real API turns each `content` into the other
// fields, so the browser specs' mocked responses stay true to it.

const checks = (done, open) => ({ checkedCount: done, uncheckedCount: open, totalChecks: done + open });

export const readme = {
  filename: 'README.md',
  number: null,
  title: 'Sample issues',
  status: 'overview',
  isTracking: false,
  isReadme: true,
  effortDays: null,
  journey: null,
  ...checks(0, 0),
  metaLine: '',
  content: '# Sample issues\n\nHow issues work here.\n',
};

export const epic = {
  filename: '001-epic-racing.md',
  number: '001',
  title: 'Racing',
  status: 'open',
  isTracking: true,
  isReadme: false,
  effortDays: 5,
  journey: 'J01',
  ...checks(1, 2),
  metaLine: '**Status:** Open · **Type:** Epic · **Journey:** J01 · **Effort:** 5 days',
  content: `# 001 — Racing

**Status:** Open · **Type:** Epic · **Journey:** J01 · **Effort:** 5 days

## Slices

- [x] [002 — Countdown](002-countdown.md)
- [ ] [003 — Ghost runner](003-ghost-runner.md)
- [ ] [004 — Results](004-results.md)
`,
};

export const countdown = {
  filename: '002-countdown.md',
  number: '002',
  title: 'Countdown',
  status: 'completed',
  isTracking: false,
  isReadme: false,
  effortDays: 1,
  journey: 'J01',
  ...checks(2, 0),
  metaLine: '**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day',
  content: `# 002 — Countdown

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Show a **visible** countdown. Read the [pace notes](../specs/pace.md#warm-up).

## Dependencies

- None

## Definition of done

- [x] Tests pass
- [x] Pushed
`,
};

export const ghost = {
  filename: '003-ghost-runner.md',
  number: '003',
  title: 'Ghost runner',
  status: 'open',
  isTracking: false,
  isReadme: false,
  effortDays: 2.5,
  journey: 'J02',
  ...checks(1, 1),
  metaLine: '**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2.5 days',
  content: `# 003 — Ghost runner

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2.5 days

## Dependencies

- [002 — Countdown](002-countdown.md)

## Definition of done

- [x] Tests pass
- [ ] Pushed
`,
};

export const results = {
  filename: '004-results.md',
  number: '004',
  title: 'Results',
  status: 'open',
  isTracking: false,
  isReadme: false,
  effortDays: 1.5,
  journey: null,
  ...checks(0, 2),
  metaLine: '**Status:** Open · **Type:** Slice · **Journey:** n/a · **Effort:** 1.5 days',
  content: `# 004 — Results

**Status:** Open · **Type:** Slice · **Journey:** n/a · **Effort:** 1.5 days

## Dependencies

- [002 — Countdown](002-countdown.md)
- [003 — Ghost runner](003-ghost-runner.md)
- [009 — Never written](009-never-written.md)

## Definition of done

- [ ] Tests pass
- [ ] Pushed

## Notes

Related, but not a dependency: [001 — Racing](001-epic-racing.md)
`,
};

export const sampleIssues = [readme, epic, countdown, ghost, results];

export const paceNotes = {
  path: 'docs/specs/pace.md',
  content: '# Pace notes\n\n## Warm up\n\nStart slowly.\n',
};

/** The same issue after a contributor finishes it. */
export function completed(issue) {
  const metaLine = issue.metaLine.replace('Open', 'Completed');
  return {
    ...issue,
    status: 'completed',
    ...checks(issue.totalChecks, 0),
    metaLine,
    content: issue.content.replace(issue.metaLine, metaLine).replaceAll('- [ ]', '- [x]'),
  };
}
