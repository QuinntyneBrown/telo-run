# 0001 — Workspace and allowed imports

**Status:** Accepted · **Date:** 2027-01-01 · **Issue:** [002](../issues/002-first-running-slice.md)

## Context

Calculations must be tested alone, and Web Bluetooth and storage must stay in one place
([L2-107](../specs/L2.md#l2-107-angular-workspace-and-code-style)). Several people and agents work on the app at once.

## Decision

One Angular workspace in `frontend/` holds the application `run` and six libraries: `domain`, `api`, `components`,
`infrastructure`, `music` and `world`.

- `frontend/tools/checks/rules.mjs` holds the table of allowed imports. The linter and `npm run check` both read it.
- `domain` imports nothing and names no browser interface.
- The app compiles the libraries from their sources, through the path names in `tsconfig.json`. They are not built or
  published as packages, because nothing else uses them.
- TypeScript 6.0 is used, the newest version that Angular 22 accepts.

## Consequences

- One build and one test run cover every library, and a change in a library shows at once.
- A new library needs a row in the table, a path in `tsconfig.json` and an entry in `angular.json`.
- To publish a library later, it would need its own build.
