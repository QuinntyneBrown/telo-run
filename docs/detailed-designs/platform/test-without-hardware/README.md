# Test without hardware

## Overview

Automated tests are the proof that the app works. They run on any computer, without a band, a backend, a database or a
network, and give the same answer each time. Every criterion marked for a test names its requirement, so a gap can be found
by a script.

[Test strategy](../../test-strategy.md) describes page objects, fixtures, mocks and the order of work. This design covers
what enforces them.

Local terms:

- **trace header** — comment at the head of a test file that names the requirements it covers
- **stand-in** — object that takes the place of a browser interface in a test

## Description

### Building blocks

- **`traces.check.mjs`** — reads each requirement marked for Playwright or unit tests in `L2.md` and each scenario in
  `acceptance-tests.md`, and looks for a test that names the requirement and the criterion.
- **`test-rules.check.mjs`** — searches browser tests for `waitForTimeout`, `test.skip`, `test.only`, `test.fixme`, retries,
  locators in specs, `navigator.bluetooth` without the stand-in, and servers other than the static one.
- **`e2e/support/test.ts`** — Playwright's `test` with the fixtures. It aborts and reports any request without a mock.
- **`playwright.config.ts`** — projects `chromium`, `webkit`, `firefox`, `chromium-gpu` and `published`, no retries, and one
  static server.
- **`coverage.check.mjs`** — reads the coverage of `domain` by folder and fails below 90 % of branches.
- **`verify.mjs`** — runs lint, types, format, unit tests, checks, browser tests and the build in this order, and prints the
  commit it ran on.
- **`.github/workflows/verify.yml`** — runs `verify.mjs` on every push to `main`.

### Interfaces and data

```ts
// Acceptance Test
// Traces to: L2-033 AC1, L2-033 AC2
// Description: Pause holds the whole race and is always one press away
```

The header names criteria where the file covers only some. `traces.check.mjs` prints a table of requirement, criterion and test
paths.

### Failure handling

- A flaky test is a failing test. The suite runs three times in a row before a release, without retries.
- A failed browser test keeps its trace and a picture in `test-results/`, which Git ignores.
- A missing browser stops the run with the install command.

### Security and privacy

Tests use built data, never a real person's export. Workflow permissions are read only, and no secret is used.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-109`](../../../specs/L2.md#l2-109-automated-tests) | [`L1-027`](../../../specs/L1.md) | **Automated tests.** |

## Diagrams

### System context

The runner is checked by tests in Telo Run. Telo Run runs its checks in GitHub.

![C4 system context for test without hardware](diagrams/c4-context.png)

### Containers

Tests drive the built app behind a static server. Nothing else is started.

![C4 container view for test without hardware](diagrams/c4-container.png)

### Components

One command runs everything in order. Rule checks keep the tests honest.

![C4 component view for test without hardware](diagrams/c4-component.png)

### Class structure

A spec depends on fixtures and page objects, never on a locator of its own.

![Class diagram for test without hardware](diagrams/class-structure.png)

### Behaviour — a change is verified before a push

The first failing step stops the rest (L2-109 AC4).

![Sequence diagram: a change is verified before a push](diagrams/sequence-verify.png)
