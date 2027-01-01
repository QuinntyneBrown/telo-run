# Acceptance tests: keep data private

Each scenario shall fail for the expected reason before the code of
[keep data private](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/privacy` shows "Page not found".

## Test data and page objects

`PrivacyPage`, `LogPage` and `RunPage`, on the published build. The request log of Playwright records each origin.

## [L2-087](../../../specs/L2.md#l2-087-no-account-and-no-backend): No account and no backend

### L2-087 AC1

> Given the app, when it is used, then it asks for no account, email, password or name, and sets no cookie of its own.

- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`; Build check — `frontend/tools/checks/privacy.check.mjs`
- **Test:** "nobody is asked who they are"
- **Arrange:** Empty storage.
- **Act:** Visit every route and read its fields, then the cookies.
- **Assert:** No field asks for an account, email, password or name of a person, and no cookie exists. The code has no `document.cookie`.

### L2-087 AC2

> Given the published app, when its parts are listed, then it is static files only, with no server code. Authentication and authorisation of users do not apply because no one else's data is reachable.

- **Proof:** Build check — `frontend/tools/checks/static-only.check.mjs`
- **Test:** "the build is static files"
- **Arrange:** The published build.
- **Act:** List file types and search for server entry points.
- **Assert:** Only HTML, CSS, JavaScript, JSON, GLB, KTX2, WASM, fonts, images and text are found.

### L2-087 AC3

> Given a backend is ever added, when its tests are checked, then they use no database of any kind.

- **Proof:** Build check — `frontend/tools/checks/no-database-in-tests.check.mjs`
- **Test:** "tests never use a database"
- **Arrange:** Every test file, and a bad example that imports an in-memory database.
- **Act:** Search the imports.
- **Assert:** The repository passes and the example fails.

## [L2-088](../../../specs/L2.md#l2-088-no-analytics-no-other-parties): No analytics, no other parties

### L2-088 AC1

> Given a whole run with no music, when requests are checked, then every one goes to the app's own origin.

- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`
- **Test:** "a run without music stays at home"
- **Arrange:** Published build, race of 1 km.
- **Act:** Race from Home to results, then visit every route.
- **Assert:** Every request goes to the app's own origin.

### L2-088 AC2

> Given a YouTube mode, when requests are checked, then the only other origins contacted by the app's page are YouTube's.

- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`
- **Test:** "music adds only YouTube"
- **Arrange:** The notice accepted, with `YouTubeStub`.
- **Act:** Play video and audio in a run.
- **Assert:** The only other origins are `www.youtube.com` and `www.youtube-nocookie.com`.

### L2-088 AC3

> Given the app and its dependencies, when they are checked, then there is no analytics, advertising, tracking or remote error reporting, and fonts are served by the app.

- **Proof:** Build check — `frontend/tools/checks/privacy.check.mjs`
- **Test:** "no tracker is shipped"
- **Arrange:** Built files and the list of packages.
- **Act:** Search for other origins, known trackers and font services.
- **Assert:** None is found. Fonts are in the build.

## [L2-091](../../../specs/L2.md#l2-091-privacy-page-and-logs): Privacy page and logs

### L2-091 AC1

> Given any screen outside a run, when the runner looks for privacy, then the page is at most two presses away and says what is stored, where, what YouTube receives and how to export and delete.

- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`; Documented review — `docs/privacy-review.md`
- **Test:** "privacy is two presses away"
- **Arrange:** Each route outside a run.
- **Act:** Reach the privacy page with the fewest presses.
- **Assert:** At most 2. The page names what is stored, where, what YouTube receives, and how to export and delete, with links. A reviewer compares it with the code.

### L2-091 AC2

> Given the app's logs, when they are written, then they stay on the device, and contain no height, weight, heart rate, device identifier or name.

- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`
- **Test:** "logs hold nothing personal"
- **Arrange:** A profile, a weight of 70.3, heart rate 142 and a device named "V35960".
- **Act:** Cause an error in each part, then open the log.
- **Assert:** The values, the device's name and its identifier are in no entry, and no request was made.

### L2-091 AC3

> Given dependencies, when they are checked before each release, then there is no known vulnerability rated high or critical in what is shipped.

- **Proof:** Documented review — `docs/privacy-review.md`
- **Test:** "shipped packages have no serious vulnerability"
- **Arrange:** The locked packages before a release.
- **Act:** Run `dependencies.check.mjs` and record the result with its date.
- **Assert:** No high or critical vulnerability is known in what is shipped.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A log that cannot be written is dropped. It never raises an error of its own. | [F1](#f1) |
| F2 | A failed audit stops the release and not the tests. | [L2-091 AC3](#l2-091-ac3), [F2](#f2) |

### F1

> A log that cannot be written is dropped. It never raises an error of its own.

- **Traces to:** [L2-091](../../../specs/L2.md#l2-091-privacy-page-and-logs), [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run)
- **Proof:** Playwright — `frontend/e2e/specs/security/keep-data-private.spec.ts`; Unit test — `frontend/projects/infrastructure/src/log/app-log.spec.ts`
- **Test:** "a log that cannot be written stays silent"
- **Arrange:** `faults.storage('log', 'refused')` and a run in progress. In the unit test, `AppLog` over a `MemoryStore` that refuses the `log` area.
- **Act:** `faults.raise('map')` in the run, run the clock 10 seconds, end the run and open the log. In the unit test, call `error()`.
- **Assert:** Time, distance and "Pause run" go on. No message about the log shows, no error is unhandled, and the log page opens with no entry. In the unit test `error()` returns without throwing, tries one write and logs nothing about itself.
- **Failure and recovery:** After `faults.clear()`, the next error is the one entry in the log. The dropped one is not written later.

### F2

> A failed audit stops the release and not the tests.

- **Traces to:** [L2-109](../../../specs/L2.md#l2-109-automated-tests)
- **Proof:** Build check — `frontend/tools/checks/dependencies.check.mjs`; Build check — `frontend/tools/checks/verify.mjs`
- **Test:** "a failed audit holds the release and not the tests"
- **Arrange:** A saved audit answer with one high vulnerability in a shipped package, and one without any. `verify.mjs` with the network off.
- **Act:** Run `dependencies.check.mjs` on both answers, then `verify.mjs`.
- **Assert:** The first answer fails and names the package. `verify.mjs` passes, because it does not run the audit.
- **Failure and recovery:** With the package updated, the second answer passes and the release can go on.
