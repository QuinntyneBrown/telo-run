# Export and import

## Overview

The runner's data is theirs. Export saves all of it as one readable file. Import brings it back, into an empty
app or beside data that is already there, and changes nothing until the runner has seen what the file holds.

Local terms:

- **export file** — JSON file with a format version
- **plan of an import** — what would be added, replaced or kept, worked out before any change
- **part** — one numbered file of a large export

## Description

### Building blocks

- **`DataPage`** (`run`, route `/settings/data`) — export, import and delete.
- **`exportData()`** (`domain`) — turns records into the export form, run by run.
- **`ExportWriter`** (`infrastructure`) — reads runs in batches of 20 and adds text to a `Blob`. It gives the
  page a turn between batches.
- **`readExport()`** (`domain`) — parses and checks a file. It returns data or a reason, and never partial
  data.
- **`planImport()`** (`domain`) — compares a file with what is stored.
- **`Importer`** (`infrastructure`) — writes the plan in one transaction.
- **`docs/data-format.md`** — every field with its unit.

### The file

`telo-run-2026-12-31.json`, or `telo-run-2026-12-31-1-of-3.json` when it would pass 100 MB.

```json
{
  "format": "telo-run", "version": 1, "exportedAt": "2026-12-31T10:00:00Z",
  "part": 1, "parts": 1, "exportId": "…",
  "profile": { "heightCm": 175, "birthYear": null, "sex": null, "goalKg": 74 },
  "weights": [{ "date": "2026-12-01", "kg": 70.3 }],
  "runs": [{ "id": "…", "startedAt": "…", "distanceM": 5000, "runningMs": 1800000,
    "sources": { "speed": ["entered"], "heartRate": ["simulated"] },
    "points": { "fields": ["elapsedMs", "distanceMm", "speedCentiKmh", "inclineHalfPercent",
      "heartRateBpm", "heartRateSource"], "rows": [[0, 0, 1000, 0, null, "none"]] } }],
  "playlist": [], "settings": {}
}
```

Points are rows of numbers, because names on each would triple the size. Remembered devices and diagnostic
recordings are left out.

### Checks on a file

1. Size at most 200 MB for a part. JSON, `format` and `version` known.
2. Every value has the right type and lies in its range, points included.
3. All parts of one `exportId` are present.
4. Unknown fields are dropped. Nothing from the file becomes a key, an address or markup.

### Merge and replace

- **Replace** puts the file's data in place of everything, in one transaction.
- **Merge** adds runs whose identifier is new. Weights on the same date ask once: keep mine or use the file's.
  The profile, playlist and settings stay, and new playlist entries join the end.

### Interfaces and data

```ts
type ImportCheck =
  | { kind: 'ok'; data: ExportData; counts: { runs: number; weights: number } }
  | { kind: 'refused'; reason: 'damaged' | 'tooNew' | 'notTeloRun' | 'outOfRange' | 'partMissing'; detail: string };
```

### Failure handling

- A refused file names the problem and the place, for example "Run 3 has a distance below 0". Nothing changes.
- A write that fails undoes the whole transaction, so the data is as it was.
- Import is off while a run is in progress.

### Security and privacy

Before saving, the page says that the file is not encrypted and holds personal data. Files are untrusted. They
are parsed with `JSON.parse`, checked, and copied field by field into new objects.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-083`](../../../specs/L2.md#l2-083-export) | [`L1-020`](../../../specs/L1.md#l1-020-the-runners-data) | **Export.**<br>**AC1.** Given settings, when the runner exports, then one JSON file is downloaded, named with the date, that holds the profile, weights, goal, runs with all points and sources, playlist and settings, with a format version.<br>**AC2.** Given the file, when it is read, then values are in metres, seconds, kilograms and bpm, with units in the field names or the documentation in `docs/data-format.md`.<br>**AC3.** Given the file, when it is checked, then it contains no Bluetooth device identifier or diagnostic recording.<br>**AC4.** Given an export, when it is made, then the app says the file is not encrypted and holds personal data.<br>**AC5.** Given 1,000 runs of 1 hour, when they are exported, then the app stays usable and the file is complete, or is split into numbered files the import accepts together. |
| [`L2-084`](../../../specs/L2.md#l2-084-import) | [`L1-020`](../../../specs/L1.md#l1-020-the-runners-data) | **Import.**<br>**AC1.** Given an exported file, when it is imported into an empty app, then exporting again gives the same data apart from the export date.<br>**AC2.** Given a file, when it is chosen, then the app shows how many runs and weights it holds and offers to merge or replace before anything changes.<br>**AC3.** Given a merge, when a run with the same identifier exists, then it is not duplicated, and for weights on the same date the runner chooses once which to keep.<br>**AC4.** Given a file that is damaged, too new, not from Telo Run or holds values out of range, when it is chosen, then nothing is changed and the app says what is wrong.<br>**AC5.** Given a failure part way, when the import stops, then the data is exactly as it was before.<br>**AC6.** Given names in the file that contain markup, when they show, then they appear as plain text. |

## Diagrams

### System context

The runner exports and imports data with Telo Run. Telo Run saves to and reads from the files of the
runner.

![C4 system context for export and import](diagrams/c4-context.png)

### Containers

Files go directly between the app and the runner's folder.

![C4 container view for export and import](diagrams/c4-container.png)

### Components

Reading, checking and planning are pure. Only the importer writes.

![C4 component view for export and import](diagrams/c4-component.png)

### Class structure

A file becomes `ExportData` only when every check has passed.

![Class diagram for export and import](diagrams/class-structure.png)

### Behaviour — a file is merged

Nothing changes before the runner has chosen (L2-084).

![Sequence diagram: a file is merged](diagrams/sequence-import.png)
