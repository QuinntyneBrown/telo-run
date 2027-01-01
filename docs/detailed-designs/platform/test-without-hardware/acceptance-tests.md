# Acceptance tests: test without hardware

Each scenario shall fail for the expected reason before the code of
[test without hardware](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `traces.check.mjs` lists every requirement as without a test.

## Test data and page objects

Each rule check has bad examples: a spec with `waitForTimeout`, one with a locator, one with a skipped test, and a requirement
without a test.

## [L2-109](../../../specs/L2.md#l2-109-automated-tests): Automated tests

### L2-109 AC1

> Given each acceptance criterion marked for Playwright or unit tests, when the tests are searched, then at least one names its L2 in a `Traces to:` header.

- **Proof:** Build check — `frontend/tools/checks/traces.check.mjs`
- **Test:** "every criterion has its test"
- **Arrange:** `L2.md`, each `acceptance-tests.md` and every test file.
- **Act:** Run the check.
- **Assert:** Each criterion marked for Playwright or unit tests has at least one test that names it. The bad example is reported.
- **Failure and recovery:** While features are still being built, only requirements marked "Implemented" or "Partial" are demanded, and the rest are listed.

### L2-109 AC2

> Given web end-to-end tests, when they are checked, then they use Playwright with page objects, run only the frontend, replace every outside request with `page.route`, use the simulated band and never real Bluetooth, and contain no fixed wait, skipped test or weakened assertion.

- **Proof:** Build check — `frontend/tools/checks/test-rules.check.mjs`
- **Test:** "browser tests follow the rules"
- **Arrange:** Every spec and the bad examples.
- **Act:** Run the check.
- **Assert:** The repository passes. Each bad example fails with its rule: fixed wait, skipped test, locator in a spec, real Bluetooth, a second server, or a request without a mock.

### L2-109 AC3

> Given the test command, when it is run without a network or Bluetooth, then all tests pass, three times in a row, in Chromium. Screens and hand-set runs also pass in WebKit and Firefox.

- **Proof:** Build check — `frontend/tools/checks/verify-offline.check.mjs`
- **Test:** "the suite passes three times without a network"
- **Arrange:** A computer with its network off and no Bluetooth.
- **Act:** Run the test command three times.
- **Assert:** All pass each time in Chromium, and the tagged ones in WebKit and Firefox.

### L2-109 AC4

> Given lint, types, formatting, unit tests, end-to-end tests and the production build, when a change is pushed, then all have passed on that exact revision.

- **Proof:** Build check — `frontend/tools/checks/verify.mjs`
- **Test:** "a push has passed every step"
- **Arrange:** A clean tree.
- **Act:** Run `npm run verify`.
- **Assert:** Lint, types, format, unit tests, browser tests and build pass, and the commit printed is the one pushed.
- **Failure and recovery:** A tree with changes that are not committed is refused.

### L2-109 AC5

> Given metrics, calories, decoders, pacing, ghosts, standings and imports, when unit test coverage is measured, then at least 90 % of their branches are covered.

- **Proof:** Build check — `frontend/tools/checks/coverage.check.mjs`
- **Test:** "the rules are covered"
- **Arrange:** Coverage of metrics, calories, decoders, pacing, ghosts, standings and imports.
- **Act:** Run the check.
- **Assert:** Each has at least 90 % of its branches covered.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A flaky test is a failing test. The suite runs three times in a row before a release, without retries. | [L2-109 AC2](#l2-109-ac2), [L2-109 AC3](#l2-109-ac3) |
| F2 | A failed browser test keeps its trace and a picture in `test-results/`, which Git ignores. | [F2](#f2) |
| F3 | A missing browser stops the run with the install command. | [F3](#f3) |

### F2

> A failed browser test keeps its trace and a picture in `test-results/`, which Git ignores.

- **Traces to:** [L2-109](../../../specs/L2.md#l2-109-automated-tests)
- **Proof:** Build check — `frontend/tools/checks/verify.mjs`
- **Test:** "a failed browser test leaves its evidence"
- **Arrange:** An example spec that fails on purpose, run with the repository's `playwright.config.ts`.
- **Act:** Run it, then ask Git for changes.
- **Assert:** The command fails after one try. `test-results/` holds a trace and a picture for the test, and Git lists neither.
- **Failure and recovery:** The corrected spec passes, and the old evidence is gone.

### F3

> A missing browser stops the run with the install command.

- **Traces to:** [L2-109](../../../specs/L2.md#l2-109-automated-tests)
- **Proof:** Build check — `frontend/tools/checks/verify.mjs`
- **Test:** "a missing browser is explained"
- **Arrange:** `PLAYWRIGHT_BROWSERS_PATH` set to an empty folder.
- **Act:** Run `npm run e2e`.
- **Assert:** It stops with an error and shows `npx playwright install`. No test is reported as passed or skipped.
- **Failure and recovery:** With the browsers in place the same command runs the suite.
