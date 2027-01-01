# Acceptance tests: protect the browser

Each scenario shall fail for the expected reason before the code of
[protect the browser](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `headers.check.mjs` finds no `headers.json`.

## Test data and page objects

Published build behind the local server with `headers.json`. Hostile strings: `<script>`, `<img onerror>`, direction
marks and 10,000 characters.

## [L2-089](../../../specs/L2.md#l2-089-browser-protections): Browser protections

### L2-089 AC1

> Given the app's pages, when they are served as documented, then a Content Security Policy allows scripts, styles, workers, images and connections only from the app's origin, plus what the YouTube player needs, and forbids objects and framing by others.

- **Proof:** Playwright — `frontend/e2e/specs/security/content-security-policy.spec.ts`; Build check — `frontend/tools/checks/headers.check.mjs`
- **Test:** "the policy allows only what is needed"
- **Arrange:** The served page.
- **Act:** Read the header. In the page, try an image and a request to another origin, an object, and framing from a second page.
- **Assert:** Each directive equals the table. Every attempt is blocked.

### L2-089 AC2

> Given the policy, when scripts are allowed, then neither `unsafe-inline` nor `unsafe-eval` is among them. WebAssembly is allowed only by its own keyword if a decoder needs it.

- **Proof:** Build check — `frontend/tools/checks/headers.check.mjs`
- **Test:** "scripts have no unsafe source"
- **Arrange:** `headers.json` and the built `index.html`.
- **Act:** Read `script-src` and search for inline scripts.
- **Assert:** `unsafe-inline` and `unsafe-eval` are absent, there is no inline script or handler, and `wasm-unsafe-eval` is there only when a `.wasm` file is.

### L2-089 AC3

> Given responses, when headers are checked, then they include `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a Permissions Policy that allows Bluetooth only to the app itself.

- **Proof:** Playwright — `frontend/e2e/specs/security/content-security-policy.spec.ts`; Build check — `frontend/tools/checks/headers.check.mjs`
- **Test:** "the other headers are set"
- **Arrange:** The served page.
- **Act:** Read them.
- **Assert:** `nosniff`, `strict-origin-when-cross-origin` and a policy with `bluetooth=(self)` are present.

### L2-089 AC4

> Given a full run with the simulators, when the console is read, then there is no policy violation.

- **Proof:** Playwright — `frontend/e2e/specs/security/content-security-policy.spec.ts`
- **Test:** "a full run breaks no rule"
- **Arrange:** Simulated band, course, `YouTubeStub`.
- **Act:** Race 1 km to the results with the console listened to.
- **Assert:** No message names a policy violation.

## [L2-090](../../../specs/L2.md#l2-090-untrusted-input): Untrusted input

### L2-090 AC1

> Given text from a device name, playlist name, link, imported file or stored data, when it shows, then it is plain text and never runs.

- **Proof:** Playwright — `frontend/e2e/specs/security/protect-the-browser.spec.ts`; Unit test — `frontend/projects/domain/src/security/plain-text.spec.ts`
- **Test:** "outside text never runs"
- **Arrange:** Hostile text as device name, playlist name, link, imported name and stored value.
- **Act:** Visit each screen that shows it.
- **Assert:** It shows as typed, and the page flag that the script would set is absent.

### L2-090 AC2

> Given Bluetooth frames of random bytes and lengths from 0 to 512, when 10,000 are fed to each decoder, then none throws, hangs or yields a value outside the valid ranges.

- **Proof:** Unit test — `frontend/projects/domain/src/security/decoder-fuzz.spec.ts`
- **Test:** "random frames do no harm"
- **Arrange:** 10,000 seeded frames of 0 to 512 bytes for each decoder.
- **Act:** Decode all.
- **Assert:** None throws, all end within 5 seconds, and no value is outside its range.

### L2-090 AC3

> Given a device name longer than 40 characters or with control characters, when it shows, then it is shortened and cleaned.

- **Proof:** Playwright — `frontend/e2e/specs/security/protect-the-browser.spec.ts`; Unit test — `frontend/projects/domain/src/security/plain-text.spec.ts`
- **Test:** "device names are cleaned and cut"
- **Arrange:** A name of 200 characters with control and direction characters.
- **Act:** Connect `FakeBluetooth` with it.
- **Assert:** At most 40 characters show, without control characters.

### L2-090 AC4

> Given stored data that fails its check, when it is read, then that item is set aside and reported, and the rest of the data still loads.

- **Proof:** Playwright — `frontend/e2e/specs/security/protect-the-browser.spec.ts`; Unit test — `frontend/projects/infrastructure/src/storage/repositories.spec.ts`
- **Test:** "a bad record is set aside"
- **Arrange:** 12 runs with one damaged, and a damaged setting.
- **Act:** Open history and settings.
- **Assert:** 11 rows show, with "1 run could not be read". The setting has its first value.
- **Failure and recovery:** Export leaves the bad record out and says so.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A stored record that fails is set aside and counted. The rest loads, and settings say how many. | [L2-090 AC4](#l2-090-ac4) |
| F2 | A frame that fails is counted in diagnostics only. | [L2-020 AC6](../../band/read-the-fitpro-band/acceptance-tests.md#l2-020-ac6), [F1 of read the fitpro band](../../band/read-the-fitpro-band/acceptance-tests.md#f1) |
| F3 | A policy violation in a test fails it. In the published app it is logged by directive, without the address. | [L2-089 AC4](#l2-089-ac4), [F3](#f3) |

### F3

> A policy violation in a test fails it. In the published app it is logged by directive, without the address.

- **Traces to:** [L2-089](../../../specs/L2.md#l2-089-browser-protections)
- **Proof:** Playwright — `frontend/e2e/specs/security/content-security-policy.spec.ts`
- **Test:** "a violation is caught in tests and logged without its address"
- **Arrange:** The published build, with the violation declared to the `app` fixture as expected.
- **Act:** Add an image from `https://example.test/secret.png` to the page, then open the log.
- **Assert:** The image is blocked, and the fixture recorded one violation. The log has one entry with `img-src`, and neither "example.test" nor "secret" is in it. Without the declaration the same step fails the test.
- **Failure and recovery:** Run for 1 minute afterwards. The run works, and the log has no further entry.
