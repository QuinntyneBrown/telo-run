# Acceptance tests: track hardware checks

Each scenario shall fail for the expected reason before the code of
[track hardware checks](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `docs/hardware-checks.md` is missing.

## Test data and page objects

A list with one missing requirement, one `confirmed` without a date, and one run without the safety line, as bad examples.

## [L2-110](../../../specs/L2.md#l2-110-the-hardware-checklist): The hardware checklist

### L2-110 AC1

> Given `docs/hardware-checks.md`, when it is read, then it lists every check that needs the real band, a real heart rate monitor, a real tablet or people, each with steps, the expected result, its L2, and the state "not verified" until the owner reports a result with a date.

- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`; Documented review — `docs/hardware-checks.md`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "every check is complete and not verified"
- **Arrange:** The list.
- **Act:** Read each check's fields.
- **Assert:** Each has steps, an expected result, its L2 and "not verified", or a result with the owner's date. The owner can follow the steps.

### L2-110 AC2

> Given a criterion marked for hardware in this document, when the checklist is searched, then the criterion's L2 is there.

- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`
- **Test:** "no hardware mark is forgotten"
- **Arrange:** `L2.md` and the list.
- **Act:** Compare the requirements marked for the hardware checklist.
- **Assert:** Each has at least one check.

### L2-110 AC3

> Given a check done while running, when it is listed, then it says to control the treadmill from its console with the safety key clipped on.

- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`; Documented review — `docs/hardware-checks.md`
- **Test:** "checks while running are safe"
- **Arrange:** Checks marked as done while running.
- **Act:** Read their first steps.
- **Assert:** Each says to clip on the safety key and to control the treadmill from its console.

### L2-110 AC4

> Given a check that no owner has confirmed, when the app, `README.md` or a report describes the feature, then it is called not verified on hardware.

- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`; Documented review — `docs/hardware-checks.md`
- **Test:** "nothing claims more than is known"
- **Arrange:** `README.md`, the app's texts and reports.
- **Act:** Search for statements about the features of checks that are not confirmed.
- **Assert:** Each says "not verified on hardware".

## [L2-111](../../../specs/L2.md#l2-111-never-wait-for-hardware): Never wait for hardware

### L2-111 AC1

> Given an issue whose real-device check is open, when its other steps are complete, then it can be completed, and the check stays on the list as not verified.

- **Proof:** Documented review — `docs/definition-of-done.md`; Build check — `frontend/tools/checks/issues-hardware.check.mjs`
- **Test:** "an open check does not hold an issue"
- **Arrange:** Completed issues with a hardware check.
- **Act:** Read the issue and the list.
- **Assert:** The issue is completed and the check is still "not verified".

### L2-111 AC2

> Given an uncertain byte or behaviour, when it is needed, then the best documented interpretation is used, noted with its source in `docs/hardware-checks.md`, and kept in one place in the code so it can be corrected.

- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`; Documented review — `docs/hardware-checks.md`
- **Test:** "each interpretation is in one place"
- **Arrange:** `FITPRO_FACTS` and the list.
- **Act:** Compare identifiers and search the code for the same bytes elsewhere.
- **Assert:** Each interpreted value is in one place in the code, and its row has the source.

### L2-111 AC3

> Given a later capture disagrees with an interpretation, when it is corrected, then the frame is added as a test case with personal identifiers removed.

- **Proof:** Documented review — `docs/hardware-checks.md`; Build check — `frontend/tools/checks/captures.check.mjs`
- **Test:** "a correction brings its frame as a test"
- **Arrange:** Files in `captures/`.
- **Act:** Check each for names, identifiers, dates and a test that reads it.
- **Assert:** None holds personal data, and each has a test. A reviewer confirms it for each new capture.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A requirement marked for hardware without a check fails the build check. | [L2-110 AC2](#l2-110-ac2), [F1](#f1) |
| F2 | A `confirmed` state without a date fails too. | [F2](#f2) |
| F3 | A failed check opens an issue. The feature stays in the app, described as not verified on hardware. | [F3](#f3) |

### F1

> A requirement marked for hardware without a check fails the build check.

- **Traces to:** [L2-110](../../../specs/L2.md#l2-110-the-hardware-checklist)
- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`
- **Test:** "a requirement without its check stops the build"
- **Arrange:** An example list that lacks every check for L2-095.
- **Act:** Run the check.
- **Assert:** It exits with an error that names L2-095.
- **Failure and recovery:** With one complete check for L2-095 added, it passes.

### F2

> A `confirmed` state without a date fails too.

- **Traces to:** [L2-110](../../../specs/L2.md#l2-110-the-hardware-checklist)
- **Proof:** Build check — `frontend/tools/checks/hardware-checks.check.mjs`
- **Test:** "a confirmation needs its date"
- **Arrange:** Example lists with the states `confirmed`, `confirmed 2027-01-12` and `failed`.
- **Act:** Run the check on each.
- **Assert:** The first and third fail, and the message names the check and the missing date. The second passes.
- **Failure and recovery:** With dates added, all pass.

### F3

> A failed check opens an issue. The feature stays in the app, described as not verified on hardware.

- **Traces to:** [L2-111](../../../specs/L2.md#l2-111-never-wait-for-hardware)
- **Proof:** Build check — `frontend/tools/checks/issues-hardware.check.mjs`; Documented review — `docs/hardware-checks.md`
- **Test:** "a failed check becomes work, and the claim stays modest"
- **Arrange:** An example list with HC-05 as `failed 2027-01-12`, once without an issue and once with a link to one.
- **Act:** Run the check on both. A reviewer reads the feature's text in the app and `README.md`.
- **Assert:** The list without an issue fails and names HC-05. The feature is still in the app, described as "not verified on hardware".
- **Failure and recovery:** The issue is completed and the owner repeats the check. Its state becomes `confirmed` with the new date, and the check passes.
