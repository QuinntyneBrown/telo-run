# Acceptance tests: choose and evidence the course

Each scenario shall fail for the expected reason before the code of
[choose and evidence the course](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `course-choice.check.mjs` reports that `docs/course/scores.json` is
missing.

## Test data and page objects

The checks run on the real documents and on small bad examples in `frontend/tools/checks/examples/`. The
browser tests use the test course's facts and a credits file with three entries.

## [L2-049](../../../specs/L2.md#l2-049-choosing-the-course-by-research): Choosing the course by research

### L2-049 AC1

> Given `docs/course/choice.md`, when it is read, then it compares at least 10 real places on at least 4 continents by beauty, variety along the route, water, vegetation, light, path surface, landmarks, freely licensed references, map and elevation data, and feasibility in real time, each scored from 1 to 5 with a reason and a source.

- **Proof:** Build check — `frontend/tools/checks/course-choice.check.mjs`; Documented review — `docs/course/choice.md`
- **Test:** "ten places are compared fairly"
- **Arrange:** The scores file and the document.
- **Act:** Count places, continents, criteria, reasons and sources.
- **Assert:** At least 10 places on 4 continents, each with 10 scores from 1 to 5, a reason and a source. A reviewer finds the reasons sound.

### L2-049 AC2

> Given the comparison, when the choice is stated, then it names one place, one route, one season and time of day, and justifies them against the two next best.

- **Proof:** Documented review — `docs/course/choice.md`
- **Test:** "one choice is justified"
- **Arrange:** The document.
- **Act:** A reviewer reads the decision.
- **Assert:** One place, route, season and time of day are named, with the case against the two next best.

### L2-049 AC3

> Given the app, when its courses are counted, then there is exactly one, and no screen offers a choice of course.

- **Proof:** Build check — `frontend/tools/checks/one-course.check.mjs`
- **Test:** "there is exactly one course"
- **Arrange:** The published files and the templates.
- **Act:** Count course files and search for a course choice.
- **Assert:** One course file exists, and no screen offers a choice.

### L2-049 AC4

> Given the chosen place, when it shows in race setup, then its name, country, route length and climb are given.

- **Proof:** Build check — `frontend/tools/checks/one-course.check.mjs`; Documented review — `docs/course/choice.md`
- **Test:** "race setup gives the place's facts"
- **Arrange:** Course file and the text rendered from it.
- **Act:** Compare name, country, length and climb with the choice and the race setup template.
- **Assert:** All four are present and equal. A screenshot in the document shows them on race setup.

### L2-049 AC5

> Given the chosen route, when its elevation is read, then any 5 km of it has at least one climb and one descent of 30 m or more each, and mountains are in view from at least half of its 500 m sections.

- **Proof:** Build check — `frontend/tools/checks/course-choice.check.mjs`
- **Test:** "the route climbs, descends and has mountains"
- **Arrange:** The elevation and the manifest of the chosen route.
- **Act:** Slide a 5 km window along it, and count sections marked with mountains.
- **Assert:** Each window climbs and descends 30 m or more. At least half of the sections have mountains in view.

### L2-049 AC6

> Given each of the three best candidates, when `docs/course/choice.md` is read, then it lists the views in the order a runner meets them in each direction, with the distance, what comes into view and a source, and says which direction is better.

- **Proof:** Documented review — `docs/course/choice.md`
- **Test:** "the views were studied in order"
- **Arrange:** The three best candidates.
- **Act:** Read the list of views in each direction.
- **Assert:** Each view has a distance, what appears and a source, and the better direction is stated.

## [L2-050](../../../specs/L2.md#l2-050-the-reference-set): The reference set

### L2-050 AC1

> Given `docs/course/references/`, when its manifest is checked, then it lists at least 100 images, with at least 5 in each of these groups: terrain, vegetation, water, sky, light, path surface, landmarks, small details.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "the set is large and even"
- **Arrange:** The manifest.
- **Act:** Count images and groups.
- **Assert:** At least 100 in all and 5 in each of the eight groups.

### L2-050 AC2

> Given the route is divided into 500 m sections, when the manifest is checked, then each section has at least 3 images from at least 2 directions.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "every section is seen from two sides"
- **Arrange:** The manifest and the route length.
- **Act:** Group by 500 m section.
- **Assert:** Each has at least 3 images, whose directions form 2 or more groups at least 45 degrees apart.
- **Failure and recovery:** An example with one section short fails and names it.

### L2-050 AC3

> Given the chosen time of day, when the manifest is checked, then at least 20 images show it.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "the chosen light is well covered"
- **Arrange:** The manifest.
- **Act:** Count `atChosenTime`.
- **Assert:** At least 20.

### L2-050 AC4

> Given a place with no water, sky or landmark in a section, when the section is checked, then the manifest says so instead of leaving a gap.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`; Documented review — `docs/course/choice.md`
- **Test:** "absences are stated"
- **Arrange:** A section without water.
- **Act:** Run the check with and without its `absences` entry.
- **Assert:** It passes with the entry and fails without. A reviewer agrees with each reason.

## [L2-051](../../../specs/L2.md#l2-051-sources-and-licences): Sources and licences

### L2-051 AC1

> Given every image in the manifest, when it is checked, then it has a source address, author, licence name and licence address, the date it was seen, the route section and the group.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "each entry is complete"
- **Arrange:** The manifest.
- **Act:** Check fields.
- **Assert:** Address, author, licence name and address, date, section and group are present in every entry.

### L2-051 AC2

> Given an image file in the repository, when it is checked, then its licence is public domain, CC0, CC BY or CC BY-SA, and the manifest gives the attribution it requires. Every other image is a link only.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "only free licences become files"
- **Arrange:** Entries with files.
- **Act:** Check the licence and attribution.
- **Assert:** Each file is public domain, CC0, CC BY or CC BY-SA, with the attribution it needs. An example under CC BY-NC fails.

### L2-051 AC3

> Given an image file without a manifest entry, when the check runs, then it fails.

- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "an unknown image fails"
- **Arrange:** A folder with one extra image.
- **Act:** Run the check.
- **Assert:** It fails and names the file.

### L2-051 AC4

> Given course data, models, textures or fonts from others, when the app's credits open, then each is listed with its author and licence.

- **Proof:** Build check — `frontend/tools/checks/credits.check.mjs`
- **Test:** "everything used is credited"
- **Arrange:** Course data, models, textures and fonts in the build, and `credits.json`.
- **Act:** Compare them, and render the credits route.
- **Assert:** Each work by others is listed with author and licence.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | An image without an entry, or with another licence, fails the check, and the change is not published. | [L2-051 AC2](#l2-051-ac2), [L2-051 AC3](#l2-051-ac3) |
| F2 | A source that disappears keeps its entry with the date it was seen. A committed file stays valid under the licence recorded. | [F2](#f2) |
| F3 | A section that falls short of 3 images from 2 directions fails, unless `absences` explains it. | [L2-050 AC2](#l2-050-ac2), [L2-050 AC4](#l2-050-ac4) |

### F2

> A source that disappears keeps its entry with the date it was seen. A committed file stays valid under the licence recorded.

- **Traces to:** [L2-051](../../../specs/L2.md#l2-051-sources-and-licences)
- **Proof:** Build check — `frontend/tools/checks/references.check.mjs`
- **Test:** "a vanished source does not break the evidence"
- **Arrange:** An example manifest whose source address no longer answers, with its committed file, licence and `seenOn` date. A copy lacks the date.
- **Act:** Run the check on both with the network off.
- **Assert:** The first passes, because the check never asks the address. The copy fails and names the entry and the missing date.
- **Failure and recovery:** With the date put back, the copy passes.
