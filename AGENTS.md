# Telo Run: agent instructions

This file is the single source of truth for every coding agent. It is the only instruction file
anyone updates: put every shared instruction here.

These files each hold the one line `@AGENTS.md`. They are pointers and must not be edited:

- `CLAUDE.md` (Claude Code)
- `GEMINI.md` (Gemini CLI)
- `.github/copilot-instructions.md` (GitHub Copilot)
- `.cursorrules` (Cursor)
- `.windsurfrules` (Windsurf)

Codex reads `AGENTS.md` directly. If a tool generates or changes an instruction file, move
anything still valid into this file and restore the pointer.

**Planned** marks something that does not exist in the repository yet. The change that adds it
also updates this file and removes the mark. Do not report a planned command as run.

## Purpose

Telo Run is a responsive web app that turns a treadmill run at home into a race through one
beautiful real place. One runner uses it indoors, looking at a tablet, laptop or TV from about a
metre away while moving. Phones work too, and everything works by touch and keyboard.

The [project brief](docs/project-brief.md) defines the product: goals, devices, racing, the
course, music, progress, constraints and success. Read it before any product work.

### Devices

These decisions match the brief:

- **The app does not connect to a treadmill.** The owner's Echelon Stride enforces security that
  prevents connectivity. Do not build a treadmill driver, a mock treadmill, belt controls or
  Fitness Machine Service (FTMS) support. No screen sets, reads or reports anything of the treadmill.
- **The runner's own steps move them.** The band counts steps; steps × the runner's stride is distance, and the pace of
  the steps is speed ([L2-115](docs/specs/L2.md#l2-115-the-runners-own-steps-move-them),
  [ADR 0006](docs/adr/0006-steps-move-the-runner.md)). This is a real race with a start and a finish: a slow runner is
  left behind, and a fast one catches and passes others. Where an older document speaks of a console speed or an
  incline, L2-115 wins.
- **The app connects to a Brookstone Smart Health & Fitness Band** over Web Bluetooth. The band
  emits live heart rate, steps and other activity data such as calories. The brief describes its
  protocol and the mock band. Never write to its firmware-update service.
- **The app has connected to the real device.** On 1 January 2027 the app at `https://run.local` connected to the
  owner's Brookstone band over Web Bluetooth and showed live heart rate; the owner saw it on screen during a run.
  It uses the service `7e400001-b5a4-…` and heart rate message `15/04`. A script also read the band's
  step count (`15/0C`), which moves the runner; the app itself has not yet run a whole race on the real band. Checks that only the owner can make stay unverified in [docs/hardware-checks.md](docs/hardware-checks.md)
  until the owner records them.
- **Simulator code is only for testing.** The simulated band exists for development, tests and demos. Never let it
  stand in for the real device in a real run, and never present its values as measured.

### Rules for every change

- **The runner's safety comes first.** The app cannot control or stop the belt, so never imply that
  it can. Home before the first run, and help, say that the app is not connected to the treadmill and
  to clip on its safety key. No other screen speaks of the treadmill.
- **Be honest about data.** Label the source of every metric, including distance and pace
  estimated from steps. Never present a simulated or estimated value as measured. Show calories
  as an estimate and document the formula and sources.
- **Never wait for hardware.** Build and test with the mock band. Record what only the owner can
  check on the real band in [docs/hardware-checks.md](docs/hardware-checks.md), and never mark those checks as
  verified.
- **Keep data on the device.** No account, analytics or medical claims. Offer export, import and
  delete.
- **The app is the design.** Every screen, state, size and theme matches the approved design and its
  mock with zero differing pixels, in the issue that builds it. Live runners and course first reach
  the approved look side by side. Never change a design or reference to pass
  ([L2-114](docs/specs/L2.md#l2-114-visual-parity-with-the-design)).
- **Stay in scope.** The MVP has one course and needs no backend.
- **Respect licences.** Commit only freely licensed images, with source, author and licence. Link
  to the rest. Restate facts from Gadgetbridge and copy no GPL code.

### Reference project

[ride-one](https://github.com/QuinntyneBrown/ride-one) (MIT, same owner) is the main reference.
A checkout may exist at `~/projects/ride-one`: treat it as read only. Useful parts:

- [Course realism](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/course-realism.md)
- [ADR 0045](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/adr/0045-the-courses-rider-built-in-blender.md),
  the approach for skinned, animated characters

Its rules do not apply here. [run-one](https://github.com/QuinntyneBrown/run-one) is an unfinished
earlier copy: use it as background only and never write to it.

## Repository structure

The repository holds the brief, research, the requirements, the detailed designs, the journeys with
their estimates, these instructions, the skills, the issues with their viewer, and the start of the app in `frontend/`.
There is no CI yet.

| Path | Contents |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Shared instructions for all agents |
| [README.md](README.md) | Introduction for people: status, setup, testing and contribution workflow |
| [LICENSE](LICENSE) | MIT licence |
| [docs/project-brief.md](docs/project-brief.md) | Product brief |
| [docs/research/design-benchmark.md](docs/research/design-benchmark.md) | Design benchmark of similar apps, scoring rubric and tenfold measures |
| [docs/benchmark-ui/](docs/benchmark-ui/README.md) | Screens of the eight benchmarked apps and what to beat. Owned by their makers and kept at the owner's request: never use them in the product |
| [docs/specs/](docs/specs/) | [L1](docs/specs/L1.md) and [L2](docs/specs/L2.md) requirements, their [coverage of the brief](docs/specs/brief-coverage.md) and [uncertain requirements](docs/specs/uncertain-requirements.md) |
| [docs/detailed-designs/](docs/detailed-designs/) | Designs by subsystem and feature, with their coverage of the requirements, an [architecture](docs/detailed-designs/architecture.md), a [test strategy](docs/detailed-designs/test-strategy.md) and [dependencies](docs/detailed-designs/dependencies.md) |
| [docs/course/](docs/course/) | The course: why the place was [chosen](docs/course/choice.md) and where its [data](docs/course/data.md) comes from |
| [tools/course/](tools/course/) | Scripts that fetch and build the course data, its saved inputs and its checks |
| [docs/journeys.md](docs/journeys.md) | Every user journey, highest value first, with its fixed estimate and completion |
| [docs/estimates/](docs/estimates/README.md) | Effort and completion of each detailed design. The journey estimates are derived from them |
| [docs/designs.md](docs/designs.md) | The approved design in Magic Patterns: frames, states and checks. Build only from this version |
| [docs/mocks/](docs/mocks/README.md) | HTML mocks of every screen and state of the approved design, with a gallery, a manifest and the pinned captures |
| [docs/design-system/](docs/design-system/README.md) | Design system: tokens, components and patterns taken from the mocks, which load them. Open `index.html` |
| [docs/design-rounds/](docs/design-rounds/) | Brand files and pictures of the [approved version](docs/design-rounds/approved/README.md), the superseded rounds, and the [scoreboard](docs/design-rounds/scoreboard.md) |
| [docs/issues/](docs/issues/) | Numbered issues, with [conventions](docs/issues/README.md) and a [template](docs/issues/TEMPLATE.md) |
| [docs/hardware-checks.md](docs/hardware-checks.md) | Checks only the owner can do with real hardware |
| [docs/definition-of-done.md](docs/definition-of-done.md) | Detailed completion steps |
| [tools/issues-viewer/](tools/issues-viewer/) | Local viewer for the issues, with its tests |
| [tools/mocks/](tools/mocks/) | Browser tests of the mocks, and their comparison with the approved design |
| [tools/design-system/](tools/design-system/) | Builder of the design system's pages, their words, and their browser tests |
| [package.json](package.json) | Commands for the whole repository. The app has its own in `frontend/` |
| [frontend/](frontend/) | Angular workspace: the application `run` and the libraries `domain`, `api`, `components`, `infrastructure`, `music` and `world` in `frontend/projects/`, browser tests in `frontend/e2e/`, and rule checks in `frontend/tools/checks/` |
| [tools/blender/](tools/blender/README.md) | Blender scripts that build the runners' files, their sources and licences |
| [tools/scenery/](tools/scenery/README.md) | Scripts that build the place: ground, trees, mountains, sky and their light |
| [docs/adr/](docs/adr/) | Architecture decision records |
| [docs/deployment.md](docs/deployment.md) | What a static host needs |
| [docs/assets/](docs/assets/) | Template logos, not used by the README |
| [.agents/skills/](.agents/skills/) | Skills for Codex and other agents |
| [.claude/skills/](.claude/skills/) | The same skills for Claude Code |

## Commands

### Available now

```sh
git clone https://github.com/QuinntyneBrown/telo-run.git
cd telo-run
```

Run these from the repository root. The app needs Node.js 24.15 or later, or 22.22.3 or later in version 22:

| Command | Purpose |
| --- | --- |
| `npm ci && npx playwright install chromium` | Install the packages of the tools and of `frontend/`, and the test browser |
| `npm start` | Serve the app at `http://localhost:4200`. Add `-- --port 4300` for another port |
| `npm test` | Run every required check: the issues viewer's tests, the course checks, the tests of the mocks and the design system, and `npm run verify` of the app |
| `npm run issues` | Browse the issues at `http://127.0.0.1:4321`. Needs no install; `PORT` changes the port |
| `npm run test:course` | Check the course data against its sources, with the evidence behind it |
| `npm run test:mocks` | Run only the mocks' tests: coverage, keyboard, focus, dialogs, notifications, accessibility and every size |
| `npm run design-system` | Write the pages of the [design system](docs/design-system/README.md#update) again from the mocks and its styles |
| `npm run test:design-system` | Run only the design system's tests: one source for every value, every page in both themes and sizes, contrast and the exported tokens |
| `npm run mocks:compare` | Compare the mocks with the pinned captures of the design. See [the mocks](docs/mocks/README.md#checks) |
| `npm run test:server`, `npm run test:e2e` | Run only the issues viewer's server tests, or only its Playwright tests |

Run these from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm ci`, `npm start` | Install and serve the app alone |
| `npm run build` | Create the production build in `dist/run/browser/` |
| `npm run verify` | Run every check below, side by side where possible |
| `npm test` | Run the unit tests once, without watching |
| `npm run e2e` | Run the Playwright acceptance tests on a build served as static files |
| `npm run check` | Check the workspace rules on the sources and the production build |
| `npm run lint` | Check lint rules, styles and types |
| `npm run format:check`, `npm run format` | Check or repair the formatting |
| `npm run check:checkout` | Install and start a copy of the tracked files. Run it when the setup or its commands change |

After changing an instruction file, run this from the repository root. It prints nothing when every pointer is correct:

```sh
for f in CLAUDE.md GEMINI.md .github/copilot-instructions.md .cursorrules .windsurfrules; do
  printf '@AGENTS.md\n' | cmp - "$f"
done
```

### Planned

This command does not work yet. Run it from `frontend/` once it is added:

| Planned command | Purpose |
| --- | --- |
| `npm run parity` | Compare the approved designs, the mocks and the app pixel by pixel. Add `-- <screen>` for one screen |

The runners are built with Blender 5.x scripts: [tools/blender](tools/blender/README.md) has the exact commands. Document
each further script's command when it is added. `node frontend/projects/world/page/serve.mjs` serves the live race at `http://127.0.0.1:4300/`, and the
runners on their own at `/figures.html`. In `frontend/`, `npx playwright test -c projects/world/page` tests that page.

## Conventions

These apply to the application code.

- **Stack:** a static Angular and TypeScript app, with Three.js rendering through WebGPU and a
  WebGL2 fallback. Prefer current Angular practice: standalone components, signals and lazy routes.
- **Components:** one folder per component, with separate `.ts`, `.html` and `.scss` files.
- **Look:** simple first, deeper on request. No filler, no needless captions, no beige or cream: pure white,
  near-black and neutral grey. See "Look" in the [brief](docs/project-brief.md) and L2-112.
- **Runner:** one continuous, realistic skinned body with epic shadows. Never joined blocks, tubes or balls, not even
  as a stand-in. See "The runner" in the brief and L2-060.
- **Styles:** BEM class names and design tokens. No Tailwind or other utility framework.
- **Devices:** put the band behind an interface with a real and a simulated implementation.
  Keep Web Bluetooth calls inside the real one. Explain clearly when a browser cannot connect.
- **Course assets:** keep the Blender script beside the workflow that produces each compact GLB
  file. Load models lazily. Hold 60 fps on a mid-range tablet by using quality tiers.
- **Long runs:** the app must stay stable for two hours. Bound live data, and release timers,
  listeners, subscriptions and Three.js resources when their owner is destroyed.
- **Accessibility:** meet WCAG 2.2 AA, honour reduced motion, and keep text and controls usable at
  running pace.
- **Offline:** everything except YouTube works offline after the first load.
- **YouTube:** follow the player's terms and say when a video is unavailable.
- **Decisions:** record a significant technical choice in [docs/adr/](docs/adr/).
- **Writing:** use plain language in documents and the interface. Check every path, command and
  link against the checkout.

The workspace was made with `--ai-config=none`, because other values write agent instruction files. Keep the
root `.gitignore` covering dependencies, build output and test reports.

## Issue tracking

Track work as numbered Markdown files in [docs/issues/](docs/issues/README.md). Do not use GitHub Issues.

- Every software change needs an issue. Changes to documentation or instructions alone do not.
- Create issues with the `creating-issues` skill, from
  [TEMPLATE.md](docs/issues/TEMPLATE.md), and add them to the index in
  [README.md](docs/issues/README.md).
- Name files `NNN-short-slug.md`, numbered from `001`. Never reuse a number.
- Keep the line `**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day`
  in that format, because the viewer reads it. Status is `Open` or `Completed`.
- Link the issues that must be completed first under `## Dependencies`, or write `- None`.
- Split any slice larger than three days, or make it an epic.
- The viewer has changes that the bundled copy in the `creating-issues-viewer` skill lacks. Do not
  copy the bundled files over it.

## Definition of done

An issue is done when every step that applies is complete, in this order. Mark a step that does not
apply `N/A — <reason>` in the issue. The [definition of done](docs/definition-of-done.md) holds the
details and must agree with this list.

1. L1 and L2 requirements are written or updated, with acceptance criteria and a status.
2. The affected journeys are updated.
3. For UI work, the design exists in Magic Patterns for every affected screen and state.
4. For UI work, HTML mocks cover every state and match the design.
5. For UI work, the design system covers every new or changed component and token.
6. The detailed design is written before the code.
7. Acceptance tests failed for the expected reason, then passed. All required checks pass.
8. For UI work, design, mock and app have zero differing pixels in every affected state, size and theme.
9. Requirement, journey and issue statuses are current, and the pushed commit is verified on GitHub.

Real-device checks do not block an issue. List them in [docs/hardware-checks.md](docs/hardware-checks.md) as
unverified.

## Skills

Look for a matching skill before starting work and again when the scope changes. Read its
`SKILL.md` from this repository and follow the references, scripts and checklists it calls for.

Claude Code uses `.claude/skills/`; Codex and other agents use `.agents/skills/`. Both contain the
same 18 skills. Only `angular-developer` differs: the `.agents` copy is newer and covers
Angular 22.2. When you change a project skill, change both copies.

### Mandatory skills

A skill named as MUST use is mandatory. Read the repository's own copy before starting and follow
all of it, except where this file overrides it.

- Implementation work MUST use `/implementing-issues` and `/implementing-incrementally`.
- It MUST also use each skill that fits the stack. Angular work MUST use `angular-developer`.

### Available skills

| Skill | Use it to |
| --- | --- |
| [implementing-issues](.agents/skills/implementing-issues/SKILL.md) | Implement a numbered issue from start to finish |
| [implementing-incrementally](.agents/skills/implementing-incrementally/SKILL.md) | Deliver a change in small, tested slices |
| [creating-issues](.agents/skills/creating-issues/SKILL.md) | Write a numbered issue |
| [creating-and-implementing-issues](.agents/skills/creating-and-implementing-issues/SKILL.md) | Create an issue and then implement it |
| [creating-issues-viewer](.agents/skills/creating-issues-viewer/SKILL.md) | Set up issue tracking and its viewer |
| [engineering-requirements](.agents/skills/engineering-requirements/SKILL.md) | Write L1 and L2 requirements |
| [writing-html-mocks](.agents/skills/writing-html-mocks/SKILL.md) | Mock every screen in every state |
| [extracting-design-systems](.agents/skills/extracting-design-systems/SKILL.md) | Build the design system from the mocks |
| [writing-software-design-documents](.agents/skills/writing-software-design-documents/SKILL.md) | Write detailed designs from the requirements |
| [estimating-designs](.agents/skills/estimating-designs/SKILL.md) | Estimate effort and progress |
| [angular-new-app](.agents/skills/angular-new-app/SKILL.md) | Create the Angular workspace |
| [angular-developer](.agents/skills/angular-developer/SKILL.md) | Write and test Angular code |
| [creating-videos](.agents/skills/creating-videos/SKILL.md) | Make narrated videos |
| [writing-feature-prompts](.agents/skills/writing-feature-prompts/SKILL.md) | Write a prompt for a feature or bug fix |
| [grilling](.agents/skills/grilling/SKILL.md) | Question a plan in depth |
| [grill-me](.agents/skills/grill-me/SKILL.md) | The same, started only by the user |
| [time-bound-answers](.agents/skills/time-bound-answers/SKILL.md) | Answer within a word or time limit |
| [time-bound-requests](.agents/skills/time-bound-requests/SKILL.md) | Finish a task within a time limit |

### Where this file overrides the skills

The skills came from another project, Tutti. Here:

- Use the Telo Run file in Magic Patterns, linked from [docs/designs.md](docs/designs.md), not the
  "Tutti Peer Network Branding" file.
- There is no `VERSION` file, commit hook or automatic local deployment.
- `implementing-incrementally` mentions the skills `git-workflow-and-versioning` and
  `test-driven-development`, and a shared definition-of-done reference. None is in this
  repository. Use the definition of done, test rules and delivery rules in this file.
- Its examples that build a database, API and UI together do not change the test rules below.
- Set up Playwright for browser tests, not the other tools `angular-developer` lists.
- A time limit never removes a required check.

## Test rules

These rules are mandatory. They override conflicting text in any skill or other document.

### Acceptance tests first (ATDD)

Follow this order for every slice:

1. Map each acceptance criterion to an executable acceptance test.
2. Run the test before writing production code. Confirm that it fails because the behaviour is
   missing, not because of setup. Resolve an unexpected pass or error first.
3. Make the smallest change that passes, then rerun the test.
4. Refactor and run the regression checks.

### Web end-to-end tests

- Write all of them with Playwright and the Page Object Model.
- They NEVER start or call the backend. Run only the frontend.
- Mock every API call with the Playwright Mock API (`page.route`).
- Use the simulated band, never real Bluetooth hardware.
- Reuse page and component objects for locators and actions. Keep assertions about visible outcomes
  in the specs.

### Backend tests

- They NEVER use a database of any kind. Mock data access.
- No backend is planned for the MVP. This rule applies if one is added.

### All tests

- Cover success, failure and recovery.
- Do not use fixed sleeps, skip tests or weaken assertions.
- Report each criterion with its test path, commands, failing and passing results, and regression
  evidence. Explain why any criterion is not tested in a browser.

## Delivery

- **Target:** push to `main` at <https://github.com/QuinntyneBrown/telo-run>. Do not use feature
  branches or pull requests unless the task asks for them.
- **Before starting:** verify the repository, branch and access. Fetch `origin`. If the checkout is
  clean and behind, fast-forward it.
- **Commits:** make each commit small, coherent and tested. Start the message with the issue number
  when there is one: `NNN: <issue title>`. Otherwise use a short imperative summary.
- **Staging:** stage only the task's own changes. Leave out secrets, temporary files and unrelated
  work. Preserve other contributors' changes.
- **When to push:** push each completed change before starting the next independent one and before
  handing off. During implementation, check for unpushed work at least every 15 minutes. If it
  cannot be pushed, record why and check again. Never publish an empty or broken commit.
- **Before every push:** review the outgoing commits, fetch, and rebase your own commits onto the
  latest `main`. Run all required checks on that exact revision, and fix failures first. They are
  `npm test` from the repository root, the pointer check above and a review of paths and links.
- **Safety:** use a normal push. Never force-push, bypass protections, discard someone else's work
  or weaken tests.
- **After every push:** fetch, then confirm that `origin/main` is your commit or contains it.
- **Report:** give the branch, full commit ID, checks and results, skills used, and anything still
  outstanding. Never claim work that has not been verified.
- **Deployment:** none is set up. Do not deploy unless the task asks for it.
