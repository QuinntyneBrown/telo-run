# Acceptance tests: export and import

Each scenario shall fail for the expected reason before the code of
[export and import](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/settings/data` has no "Export my data".

## Test data and page objects

`DataPage`, `HistoryPage` and `ProgressPage`. Saved files in `e2e/data/exports/`: full, merged, damaged, too new,
from another app, out of range, and with markup in names.

## [L2-083](../../../specs/L2.md#l2-083-export): Export

### L2-083 AC1

> Given settings, when the runner exports, then one JSON file is downloaded, named with the date, that holds the profile, weights, goal, runs with all points and sources, playlist and settings, with a format version.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`
- **Test:** "one file holds everything"
- **Arrange:** A profile, weights, goal, 3 runs, playlist and settings.
- **Act:** Press "Export my data".
- **Assert:** `telo-run-2026-12-31.json` is downloaded. It holds each of these, all points with sources, and `version` 1.

### L2-083 AC2

> Given the file, when it is read, then values are in metres, seconds, kilograms and bpm, with units in the field names or the documentation in `docs/data-format.md`.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/domain/src/data/export-data.spec.ts`
- **Test:** "values have documented units"
- **Arrange:** The file, and `docs/data-format.md`.
- **Act:** Compare field names.
- **Assert:** Every field is in the document with metres, seconds or milliseconds, kilograms or bpm, and the values match.

### L2-083 AC3

> Given the file, when it is checked, then it contains no Bluetooth device identifier or diagnostic recording.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/domain/src/data/export-data.spec.ts`
- **Test:** "devices and recordings stay out"
- **Arrange:** A remembered device and a recording.
- **Act:** Export and search the file.
- **Assert:** The device's name and identifier, and the frames, are absent.

### L2-083 AC4

> Given an export, when it is made, then the app says the file is not encrypted and holds personal data.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`
- **Test:** "the runner is told what the file is"
- **Arrange:** The data page.
- **Act:** Press Export.
- **Assert:** "This file is not encrypted and holds personal data" shows before the download.

### L2-083 AC5

> Given 1,000 runs of 1 hour, when they are exported, then the app stays usable and the file is complete, or is split into numbered files the import accepts together.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/infrastructure/src/data/export-writer.spec.ts`
- **Test:** "a large export keeps the app usable"
- **Arrange:** 1,000 runs of 1 hour.
- **Act:** Export while pressing another control.
- **Assert:** The control answers within 200 ms. The parts are numbered, and importing them together gives 1,000 runs.
- **Failure and recovery:** A missing part is named and nothing is imported.

## [L2-084](../../../specs/L2.md#l2-084-import): Import

### L2-084 AC1

> Given an exported file, when it is imported into an empty app, then exporting again gives the same data apart from the export date.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/domain/src/data/read-export.spec.ts`
- **Test:** "a round trip gives the same data"
- **Arrange:** The full file and an empty app.
- **Act:** Import, then export.
- **Assert:** The two files are equal apart from `exportedAt` and `exportId`.

### L2-084 AC2

> Given a file, when it is chosen, then the app shows how many runs and weights it holds and offers to merge or replace before anything changes.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`
- **Test:** "the file is described before anything changes"
- **Arrange:** Stored data and the full file.
- **Act:** Choose the file, then close the question.
- **Assert:** Runs and weights are counted, and Merge and Replace are offered. Closing leaves the history as it was.

### L2-084 AC3

> Given a merge, when a run with the same identifier exists, then it is not duplicated, and for weights on the same date the runner chooses once which to keep.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/domain/src/data/plan-import.spec.ts`
- **Test:** "merging adds no copy"
- **Arrange:** 2 runs in both, and one date with two weights.
- **Act:** Merge and choose "Keep mine" once.
- **Assert:** History has each run once, and the weight is the stored one.

### L2-084 AC4

> Given a file that is damaged, too new, not from Telo Run or holds values out of range, when it is chosen, then nothing is changed and the app says what is wrong.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/domain/src/data/read-export.spec.ts`
- **Test:** "a bad file changes nothing"
- **Arrange:** The damaged, too new, foreign and out-of-range files.
- **Act:** Choose each.
- **Assert:** The message names the problem, and the stored data is the same.
- **Failure and recovery:** Choosing a good file afterwards works.

### L2-084 AC5

> Given a failure part way, when the import stops, then the data is exactly as it was before.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`; Unit test — `frontend/projects/infrastructure/src/data/importer.spec.ts`
- **Test:** "a failure part way is undone"
- **Arrange:** A store that fails at the 20th write.
- **Act:** Replace with the full file.
- **Assert:** Every stored record is as before, and "Nothing was changed" shows.
- **Failure and recovery:** The same import works when writes do.

### L2-084 AC6

> Given names in the file that contain markup, when they show, then they appear as plain text.

- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`
- **Test:** "markup in a file is only text"
- **Arrange:** Names with `<img onerror>` and `<script>`.
- **Act:** Import and visit history, results and playlist.
- **Assert:** The names show as typed, and no script ran.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A refused file names the problem and the place, for example "Run 3 has a distance below 0". Nothing changes. | [L2-084 AC4](#l2-084-ac4) |
| F2 | A write that fails undoes the whole transaction, so the data is as it was. | [L2-084 AC5](#l2-084-ac5) |
| F3 | Import is off while a run is in progress. | [F3](#f3) |

### F3

> Import is off while a run is in progress.

- **Traces to:** [L2-084](../../../specs/L2.md#l2-084-import)
- **Proof:** Playwright — `frontend/e2e/specs/data/export-and-import.spec.ts`
- **Test:** "import waits for the end of a run"
- **Arrange:** A run in progress in another tab, and the full file.
- **Act:** Open the data page.
- **Assert:** Import is off, with "End the run first" beside it. The stored data and the run are unchanged.
- **Failure and recovery:** End the run. Import is on without a reload, and the file is imported.
