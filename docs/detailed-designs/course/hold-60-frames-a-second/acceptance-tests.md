# Acceptance tests: hold 60 frames a second

Each scenario shall fail for the expected reason before the code of
[hold 60 frames a second](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `TierGovernor` does not exist.

## Test data and page objects

Unit tests feed lists of frame times. Checks use the real course, a field of 11 and seed 42 on the build
computer, whose graphics card is named in the report.

## [L2-067](../../../specs/L2.md#l2-067-60-fps-with-quality-tiers): 60 fps with quality tiers

### L2-067 AC1

> Given the course, when quality is set, then there are four tiers, low, medium, high and ultra, and automatic, which is the default.

- **Proof:** Unit test — `frontend/projects/domain/src/quality/tiers.spec.ts`
- **Test:** "four tiers and automatic"
- **Arrange:** The tier table and empty settings.
- **Act:** Read both.
- **Assert:** Low, medium, high and ultra exist and the setting is automatic.

### L2-067 AC2

> Given the reference tablet of A-12 and automatic quality, when a race with a field of 11 runs for 10 minutes, then the average is at least 60 frames a second, 95 % of frames take at most 20 ms and none takes more than 100 ms. This is measured by the owner.

- **Proof:** Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "the reference tablet holds 60 frames a second"
- **Arrange:** A tablet of the class in A-12 with Chrome, and a safe set-up beside the treadmill.
- **Act:** The owner runs a 10-minute race with a field of 11 and saves the frame report.
- **Assert:** The average is at least 60, 95 % of frames take at most 20 ms and none more than 100 ms. Not verified until the owner reports it.

### L2-067 AC3

> Given the build computer, when the same race is drawn at 1920 by 1200 without a frame limit, then the low tier reaches at least 240 frames a second and the high tier at least 120.

- **Proof:** Build check — `frontend/tools/checks/frame-rate.check.mjs`
- **Test:** "the build computer has a wide margin"
- **Arrange:** The same race at 1920 × 1200 without a frame limit.
- **Act:** Draw it at low and high.
- **Assert:** At least 240 frames a second at low and 120 at high.
- **Failure and recovery:** Without a graphics card the check fails and says why. It does not pass by default.

### L2-067 AC4

> Given any place on the route, when a frame is counted, then it has at most 250,000 triangles and 150 draw calls in the low tier, and 1,500,000 triangles and 400 draw calls in ultra.

- **Proof:** Build check — `frontend/tools/checks/frame-counts.check.mjs`
- **Test:** "every place stays within its counts"
- **Arrange:** Each 10 m of the route in each tier and view.
- **Act:** Count triangles and draw calls.
- **Assert:** At most 250,000 and 150 at low, 1,500,000 and 400 at ultra, and the table's values between.

### L2-067 AC5

> Given automatic quality, when fewer than 95 % of the frames in 3 seconds meet the target, then it steps down one tier within 2 seconds. It steps up only after 30 seconds with time to spare and, after a step down, at most once more in that run.

- **Proof:** Unit test — `frontend/projects/domain/src/quality/tier-governor.spec.ts`
- **Test:** "it steps down fast and up slowly"
- **Arrange:** Frame times: 90 % on time for 3 seconds, then 40 seconds with time to spare, twice.
- **Act:** Feed them.
- **Assert:** One step down within 2 seconds of the window. One step up after 30 seconds, and no second one in the run.

### L2-067 AC6

> Given a tier change, when it happens, then no blank frame shows and no frame takes longer than 100 ms.

- **Proof:** Build check — `frontend/tools/checks/frame-rate.check.mjs`
- **Test:** "a change of tier is not seen"
- **Arrange:** A run stepped through all tiers.
- **Act:** Record each frame's time and mean colour.
- **Assert:** No frame is blank, and none takes longer than 100 ms.
- **Failure and recovery:** A tier made to fail returns to the one before.

### L2-067 AC7

> Given a hidden tab, when time passes, then no frame is drawn and quality does not change.

- **Proof:** Unit test — `frontend/projects/world/src/scene/frame-loop.spec.ts`
- **Test:** "a hidden page draws nothing"
- **Arrange:** A fake page that is hidden for 10 minutes.
- **Act:** Advance time, then show it.
- **Assert:** No frame was asked for while hidden, and the tier is unchanged.
