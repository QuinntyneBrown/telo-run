# Acceptance tests: structure the workspace

Each scenario shall fail for the expected reason before the code of
[structure the workspace](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `frontend/` does not exist.

## Test data and page objects

Each check has a good and a bad example in `frontend/tools/checks/examples/`.

## [L2-107](../../../specs/L2.md#l2-107-angular-workspace-and-code-style): Angular workspace and code style

### L2-107 AC1

> Given the repository, when it is built, then the app is an Angular and TypeScript workspace under `frontend/`, with strict type checking, that produces static files only.

- **Proof:** Build check — `frontend/tools/checks/workspace.check.mjs`
- **Test:** "the workspace builds to static files"
- **Arrange:** A clean checkout.
- **Act:** Run `npm run build`.
- **Assert:** It succeeds with `strict` on and writes only static files.

### L2-107 AC2

> Given components, when they are checked, then each has its own folder with separate `.ts`, `.html` and `.scss` files, BEM class names and design tokens instead of fixed colours, sizes or spacing.

- **Proof:** Build check — `frontend/tools/checks/components.check.mjs`
- **Test:** "components follow the style"
- **Arrange:** Every component and the bad example.
- **Act:** Check folders, class names and values.
- **Assert:** Each has its three files, BEM names and tokens. The example with `#fff` and `12px` fails.

### L2-107 AC3

> Given calculations of metrics, calories, pacing, standings and charts, when their imports are checked, then they depend on neither Angular, Three.js nor the browser's device interfaces.

- **Proof:** Build check — `frontend/tools/checks/library-imports.check.mjs`
- **Test:** "calculations depend on no framework"
- **Arrange:** The import graph.
- **Act:** Compare with the table.
- **Assert:** `domain` imports nothing from Angular, Three.js or the browser's devices, and no arrow points upwards.

### L2-107 AC4

> Given Web Bluetooth, when its uses are listed, then they are only inside the real device implementations.

- **Proof:** Build check — `frontend/tools/checks/bluetooth-uses.check.mjs`
- **Test:** "Web Bluetooth stays in the drivers"
- **Arrange:** All sources.
- **Act:** List each use.
- **Assert:** Every use is in `infrastructure/src/bluetooth/`.

### L2-107 AC5

> Given a significant technical choice, when it is made, then `docs/adr/` records it.

- **Proof:** Build check — `frontend/tools/checks/decisions.check.mjs`
- **Test:** "choices are recorded"
- **Arrange:** The list in `docs/detailed-designs/dependencies.md` and `docs/adr/`.
- **Act:** Compare the records whose slice is done.
- **Assert:** Each has a file with status, context, decision and consequences.

## [L2-108](../../../specs/L2.md#l2-108-from-a-clean-checkout): From a clean checkout

### L2-108 AC1

> Given a clean checkout and the versions of Node.js and npm named in `README.md`, when the documented install and start commands are run, then the app opens at the documented local address, without Blender, a band or an account.

- **Proof:** Build check — `frontend/tools/checks/clean-checkout.check.mjs`
- **Test:** "a clean checkout starts"
- **Arrange:** Tracked files only.
- **Act:** Run the commands from `README.md`.
- **Assert:** The app opens at the documented address, without Blender, a band or an account.

### L2-108 AC2

> Given `README.md`, when it is read, then it says what Telo Run is, how to start, test and build it, how to use the simulated band, which browsers connect to the band, that the app does not connect to a treadmill, and the licences.

- **Proof:** Documented review — `README.md`; Build check — `frontend/tools/checks/readme.check.mjs`
- **Test:** "the README answers the main questions"
- **Arrange:** `README.md`.
- **Act:** Check its headings, and a reviewer follows it.
- **Assert:** It says what Telo Run is, how to start, test and build, how to use the simulated band, which browsers connect, that no treadmill is connected, and the licences.

### L2-108 AC3

> Given the published build, when it is served from any static host over HTTPS, then every address inside the app opens directly, and `docs/deployment.md` lists the headers and rules needed.

- **Proof:** Build check — `frontend/tools/checks/static-host.check.mjs`; Documented review — `docs/deployment.md`
- **Test:** "any static host will do"
- **Arrange:** The build behind the local server with `headers.json` over HTTPS with a test certificate.
- **Act:** Open each route directly, and ask for a missing file.
- **Assert:** Each route opens, and the file answers 404. The document lists the same headers and rules.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A wrong Node.js version stops `npm ci` with the version needed, by `engines` and `engine-strict`. | [F1](#f1) |
| F2 | A port in use is named by `npm start`, and `--port` changes it. | [F2](#f2) |
| F3 | Each check prints the file, the rule and the reason. | [F3](#f3) |

### F1

> A wrong Node.js version stops `npm ci` with the version needed, by `engines` and `engine-strict`.

- **Traces to:** [L2-108](../../../specs/L2.md#l2-108-from-a-clean-checkout)
- **Proof:** Build check — `frontend/tools/checks/clean-checkout.check.mjs`
- **Test:** "a wrong Node.js version is named"
- **Arrange:** A clean copy, and a Node.js version below the one in `engines`.
- **Act:** Run `npm ci`.
- **Assert:** It exits with an error that names the version needed and the one found, and installs nothing.
- **Failure and recovery:** With the version needed, `npm ci` and `npm start` work in the same copy.

### F2

> A port in use is named by `npm start`, and `--port` changes it.

- **Traces to:** [L2-108](../../../specs/L2.md#l2-108-from-a-clean-checkout)
- **Proof:** Build check — `frontend/tools/checks/clean-checkout.check.mjs`
- **Test:** "a port in use is named"
- **Arrange:** A clean copy with its packages, and another server on port 4200.
- **Act:** Run `npm start`.
- **Assert:** The output names port 4200 as in use, and the other server still answers.
- **Failure and recovery:** `npm start -- --port 4300` opens the app at `http://localhost:4300`.

### F3

> Each check prints the file, the rule and the reason.

- **Traces to:** [L2-107](../../../specs/L2.md#l2-107-angular-workspace-and-code-style)
- **Proof:** Build check — `frontend/tools/checks/workspace.check.mjs`
- **Test:** "a failing check says where and why"
- **Arrange:** The bad example of each check of this feature.
- **Act:** Run each check on its example.
- **Assert:** Each exits with an error, and prints the file, the rule and the reason.
- **Failure and recovery:** Each passes on the corrected example.
