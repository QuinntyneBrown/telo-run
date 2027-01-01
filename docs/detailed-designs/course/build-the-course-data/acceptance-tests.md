# Acceptance tests: build the course data

Each scenario shall fail for the expected reason before the code of
[build the course data](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `checkCourse()` does not exist.

## Test data and page objects

Unit tests use a square lap of 400 m with a hill of 8 m, and the real file. `RunPage`, `CourseMap`,
`SimpleView` and `CreditsPage` in the browser.

## [L2-052](../../../specs/L2.md#l2-052-real-route-and-elevation): Real route and elevation

### L2-052 AC1

> Given the course data, when `docs/course/data.md` is read, then it names the map and elevation sources, their licences, the date they were fetched and the script that turns them into the course file.

- **Proof:** Documented review — `docs/course/data.md`; Build check — `frontend/tools/checks/course-data.check.mjs`
- **Test:** "the data's origin is documented"
- **Arrange:** The document and the input folder.
- **Act:** Check that each input has a source, licence, date and script named.
- **Assert:** All are present, and a reviewer can repeat the fetch from the text.

### L2-052 AC2

> Given the built route, when it is compared with the source route, then every point is within 10 m of it and the length differs by at most 1 %.

- **Proof:** Unit test — `frontend/projects/domain/src/course/built-course.spec.ts`; Build check — `frontend/tools/checks/course-data.check.mjs`
- **Test:** "the route follows the source"
- **Arrange:** Built and source route.
- **Act:** Measure each built point to the source line, and both lengths.
- **Assert:** Each point is within 10 m, and lengths differ by at most 1 %.

### L2-052 AC3

> Given the built elevation, when it is compared with the source elevation every 50 m, then it is within 5 m, and smoothing is described in the document.

- **Proof:** Unit test — `frontend/projects/domain/src/course/built-course.spec.ts`
- **Test:** "the heights follow the source"
- **Arrange:** Built and source heights each 50 m.
- **Act:** Compare.
- **Assert:** Each is within 5 m.

### L2-052 AC4

> Given the script and its saved inputs, when it is run twice, then the course file is identical.

- **Proof:** Build check — `frontend/tools/checks/course-data.check.mjs`
- **Test:** "the script repeats itself"
- **Arrange:** Saved inputs.
- **Act:** Run the script twice.
- **Assert:** The two files have the same SHA-256.

### L2-052 AC5

> Given map data that requires attribution, when the course or map shows in the app, then the attribution is one press away at most.

- **Proof:** Build check — `frontend/tools/checks/attribution.check.mjs`; Documented review — `docs/course/data.md`
- **Test:** "attribution is one press away"
- **Arrange:** Attribution text in the course file and in the map and credits templates.
- **Act:** Check the text is shown by a control on the map.
- **Assert:** The text equals the one the licence asks for, and a reviewer confirms one press on the running app.

## [L2-053](../../../specs/L2.md#l2-053-course-data-and-laps): Course data and laps

### L2-053 AC1

> Given the course file, when it is checked against its schema, then it has a version, name, route points with distance and elevation, total distance, climb, and lap definition, and distances rise from 0 to the total.

- **Proof:** Unit test — `frontend/projects/domain/src/course/check-course.spec.ts`
- **Test:** "the file matches its schema"
- **Arrange:** The real file, and one with each field broken.
- **Act:** `checkCourse()`.
- **Assert:** The real file passes: version, name, points, total, climb and lap, with distances rising from 0 to the total. Each broken one is refused with a reason.

### L2-053 AC2

> Given a runner's distance, when the place on the course is worked out, then it is distance modulo the lap length and moves without a jump at the lap line.

- **Proof:** Unit test — `frontend/projects/domain/src/course/course-position.spec.ts`
- **Test:** "the lap line has no jump"
- **Arrange:** The 400 m square and the real file.
- **Act:** Read places from 1 m before to 1 m after a lap in steps of 1 cm.
- **Assert:** The place is distance modulo lap. No step moves more than 2 cm or turns the heading more than 1 degree on the real file.

### L2-053 AC3

> Given a run longer than one lap, when a lap is completed, then the lap count rises by one and the scene continues without a break or reload.

- **Proof:** Playwright — `frontend/e2e/specs/course/build-the-course-data.spec.ts`; Unit test — `frontend/projects/domain/src/course/course-position.spec.ts`
- **Test:** "a new lap goes on without a break"
- **Arrange:** A 1 km race on the test lap.
- **Act:** Run past 400 m.
- **Assert:** The lap marks read "Lap 2 of 3". The course view keeps its element, and no course request is made at the line.

### L2-053 AC4

> Given the runner's gradient and elevation gained on the course, when they show, then they come from the course file and are labelled as the course's.

- **Proof:** Playwright — `frontend/e2e/specs/course/build-the-course-data.spec.ts`; Unit test — `frontend/projects/domain/src/course/course-position.spec.ts`
- **Test:** "the course's gradient and climb are its own"
- **Arrange:** The test course.
- **Act:** Open the details half way up the hill.
- **Assert:** "Course gradient 8 %" and "Climb on the course 4 m" show with the course as source.

### L2-053 AC5

> Given a course file that fails its check, when a run starts, then the run works on the simple view of L2-066 and the app says the course did not load.

- **Proof:** Playwright — `frontend/e2e/specs/course/build-the-course-data.spec.ts`
- **Test:** "a damaged file leaves the race whole"
- **Arrange:** `course.json` with falling distances.
- **Act:** Start a 1 km race and finish it.
- **Assert:** "The course did not load" shows with the simple view, and results open.
- **Failure and recovery:** "Try the course again" with a good file brings the course view back.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | **The check fails.** `loadCourse()` returns `damaged`. The run uses the simple view with a straight line of the race's length, and one message says the course did not load (L2-066). | [L2-053 AC5](#l2-053-ac5) |
| F2 | **A height gap in the source** is filled from its neighbours up to 50 m, and the script fails beyond that. | [F2](#f2) |
| F3 | **The route does not close within 10 m.** The script fails and names the distance. | [F3](#f3) |

### F2

> **A height gap in the source** is filled from its neighbours up to 50 m, and the script fails beyond that.

- **Traces to:** [L2-052](../../../specs/L2.md#l2-052-real-route-and-elevation)
- **Proof:** Build check — `frontend/tools/checks/course-data.check.mjs`
- **Test:** "a small height gap is filled and a large one stops the build"
- **Arrange:** Saved example inputs with a height gap of 48 m and of 52 m.
- **Act:** Run `build-course-data.mjs` on each.
- **Assert:** The first succeeds, with heights on a straight line across the gap. The second exits with an error that names the place and the 52 m, and writes no file.
- **Failure and recovery:** With the missing heights added, the second succeeds.

### F3

> **The route does not close within 10 m.** The script fails and names the distance.

- **Traces to:** [L2-052](../../../specs/L2.md#l2-052-real-route-and-elevation)
- **Proof:** Build check — `frontend/tools/checks/course-data.check.mjs`
- **Test:** "a route that does not close stops the build"
- **Arrange:** Saved example routes whose ends are 9 m and 12 m apart.
- **Act:** Run `build-course-data.mjs` on each.
- **Assert:** The first is closed, so its last point equals its first. The second exits with an error that names 12 m, and writes no file.
- **Failure and recovery:** With its end moved within 10 m, the second succeeds.
