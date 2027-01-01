# Structure the workspace

## Overview

The app is an Angular and TypeScript workspace that anyone can start from a clean checkout with two commands. Its
libraries are divided so that calculations can be tested alone and the browser's device interfaces stay in one place.
Rules that matter are checked by scripts, not by memory.

Local terms:

- **library** — Angular workspace project with a public interface in `public-api.ts`
- **token** — named design value, such as a colour or a size

## Description

### Building blocks

- **`frontend/`** — the workspace, created with `ng new` and `--ai-config=none`. It holds the `run` application and six
  libraries, as [architecture](../../architecture.md#workspace-and-libraries) describes.
- **`library-imports.check.mjs`** and lint rules — which library may import which.
- **`components.check.mjs`** — one folder for each component with `.ts`, `.html` and `.scss`, BEM names, and tokens instead
  of fixed colours, sizes or spacing.
- **`bluetooth-uses.check.mjs`** — `navigator.bluetooth` and `Bluetooth…` types only in the device implementations.
- **`clean-checkout.check.mjs`** — copies the tracked files to an empty folder, runs the documented commands and opens the
  app.
- **`docs/adr/`** — one numbered record for each significant choice, with status, context, decision and consequences.
- **`docs/deployment.md`** — headers and the fallback rule any static host needs.

### Folder of a library

```
projects/domain/src/
├── public-api.ts
├── run/         run-engine.ts, run-engine.spec.ts …
├── calories/    racing/   fitpro/   heart-rate/
└── course/      body/     progress/ data/   storage/
```

Strict TypeScript is on, with `noUncheckedIndexedAccess`. Components are standalone with signals and use change detection
on push.

### Commands

| Command, from `frontend/` | Does |
| --- | --- |
| `npm ci` | Installs locked packages |
| `npm start` | Serves the app at `http://localhost:4200` |
| `npm run build` | Writes static files to `dist/run/browser/` |
| `npm test`, `npm run e2e`, `npm run check` | Unit tests, browser tests, build checks |
| `npm run lint`, `npm run format:check` | Rules and format |

Nothing here needs Blender. Built course files are committed, or fetched from a release of the repository with their hash
if they pass its size limits. An ADR records which.

### Serving

Every address without a file extension answers with `index.html`, so a deep address opens. Missing files with an extension
answer 404. Hashed files are kept for a year, and `index.html` and the service worker are checked each time. No deployment
is set up (see [AGENTS.md](../../../../AGENTS.md#delivery)).

### Interfaces and data

Providers in `run/src/app/app.config.ts` are the only place where an interface meets its implementation.

### Failure handling

- A wrong Node.js version stops `npm ci` with the version needed, by `engines` and `engine-strict`.
- A port in use is named by `npm start`, and `--port` changes it.
- Each check prints the file, the rule and the reason.

### Security and privacy

The lock file fixes every package. No secret or key exists in the repository or the build.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-107`](../../../specs/L2.md#l2-107-angular-workspace-and-code-style) | [`L1-027`](../../../specs/L1.md) | **Angular workspace and code style.** |
| [`L2-108`](../../../specs/L2.md#l2-108-from-a-clean-checkout) | [`L1-027`](../../../specs/L1.md) | **From a clean checkout.** |

## Diagrams

### System context

The runner starts locally or opens Telo Run. Telo Run is published to the static host. Telo Run is
checked out from GitHub.

![C4 system context for structure the workspace](diagrams/c4-context.png)

### Containers

A clean checkout gives static files. Any static host can serve them.

![C4 container view for structure the workspace](diagrams/c4-container.png)

### Components

Libraries depend downwards only. The application binds them.

![C4 component view for structure the workspace](diagrams/c4-component.png)

### Class structure

Import rules are data that the check and the linter share.

![Class diagram for structure the workspace](diagrams/class-structure.png)

### Behaviour — a clean checkout is started

The check uses only what the README says (L2-108 AC1).

![Sequence diagram: a clean checkout is started](diagrams/sequence-checkout.png)
