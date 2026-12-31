# Acceptance tests: record diagnostics

Each scenario shall fail for the expected reason before the code of
[record diagnostics](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the panel has no recording switch, and the store holds no entry.

## Test data and page objects

`BandPage` with `DiagnosticsPanel`. `FakeBluetooth` sends the published sample frame. Unit tests use
`MemoryStore`.

## [L2-009](../../../specs/L2.md#l2-009-diagnostic-recording): Diagnostic recording

### L2-009 AC1

> Given the runner turns on diagnostic recording in the band screen, when a device sends or is sent bytes, then each frame is stored with a millisecond time, direction, service, characteristic, hexadecimal bytes and what the decoder made of it.

- **Proof:** Playwright — `frontend/e2e/specs/band/record-diagnostics.spec.ts`; Unit test — `frontend/projects/infrastructure/src/diagnostics/diagnostic-recorder.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "each frame is stored whole"
- **Arrange:** Recording on, a band that sends the sample frame.
- **Act:** Connect and save.
- **Assert:** The file has a line for each write and notification with milliseconds, direction, service, characteristic, hexadecimal bytes and "heart rate 71".

### L2-009 AC2

> Given diagnostic recording is off, when devices are used, then no frame is stored. It is off by default.

- **Proof:** Playwright — `frontend/e2e/specs/band/record-diagnostics.spec.ts`; Unit test — `frontend/projects/infrastructure/src/diagnostics/diagnostic-recorder.spec.ts`
- **Test:** "nothing is kept while it is off"
- **Arrange:** Empty storage.
- **Act:** Open `/band`, connect and stream for 1 minute.
- **Assert:** The switch is off, and the `diagnostics` area is empty.

### L2-009 AC3

> Given a recording, when it reaches 20,000 entries or 3 MB, then the oldest entries are dropped and the file states how many.

- **Proof:** Unit test — `frontend/projects/domain/src/diagnostics/recording-limit.spec.ts`
- **Test:** "the oldest entries go first"
- **Arrange:** 20,005 small entries, then entries of 3 MB in total plus one.
- **Act:** Add them all.
- **Assert:** 20,000 remain and `dropped` is 5. The size stays at or below 3 MB. The text states the number.

### L2-009 AC4

> Given a recording in progress, when the runner adds a note such as the value the band itself shows, then the note is stored with its time.

- **Proof:** Playwright — `frontend/e2e/specs/band/record-diagnostics.spec.ts`
- **Test:** "a note is kept with its time"
- **Arrange:** Recording on.
- **Act:** Type "band shows 71" and press "Add note".
- **Assert:** The saved file has the note, quoted, with its time.

### L2-009 AC5

> Given a recording, when the runner saves it, then a text file is downloaded and nothing is sent anywhere, and the screen warns that the file contains device names and heart rate data.

- **Proof:** Playwright — `frontend/e2e/specs/band/record-diagnostics.spec.ts`
- **Test:** "saving warns and sends nothing"
- **Arrange:** A recording with 10 entries.
- **Act:** Press "Save recording", then confirm.
- **Assert:** The warning names device names and heart rate data. One `.txt` download starts, and the request log is empty.
- **Failure and recovery:** A failed download shows "Try again", and the recording is still there.
