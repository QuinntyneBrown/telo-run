# Telo Run

**Turn a treadmill run at home into a race through one beautiful real place.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> [!IMPORTANT]
> **The app is at its start.** You can race seven simulated runners over 5 km on a plain screen. There is no 3D course,
> no real band and no stored run yet. Most of what is under [Planned features](#planned-features) is still to be built. The [journeys](docs/journeys.md) show how much is done.

## Contents

- [About](#about)
- [Project status](#project-status)
- [Planned features](#planned-features)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Local development](#local-development)
- [Testing](#testing)
- [Repository layout](#repository-layout)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## About

Telo Run is a responsive web app, now being built, that turns a treadmill run at home into a race through one beautiful real
place. The runner looks at a tablet, laptop or TV from about a metre away, so text and controls must be easy to read and
use while moving. It will also work on phones, and by touch or keyboard.

It is the running member of the Telo family. Its closest relative and main reference is
[ride-one](https://github.com/QuinntyneBrown/ride-one), an indoor cycling app by the same owner.

## Project status

| Part | Status |
| --- | --- |
| [Product brief](docs/project-brief.md) | Available |
| [Agent instructions](AGENTS.md) and [skills](.agents/skills/) | Available |
| [Designs](docs/designs.md) | Locked. One [approved version](docs/designs.md#the-approved-version) covers every screen and state. See the [scores](docs/design-rounds/scoreboard.md) |
| [Issue tracking](docs/issues/README.md) and its [viewer](#local-development) | Available |
| Requirements, [high-level](docs/specs/L1.md) and [detailed](docs/specs/L2.md) | Written. Each says whether it is implemented |
| [Technical designs](docs/detailed-designs/README.md) | Written for every requirement; the first parts are built |
| [User journeys](docs/journeys.md) and [estimates](docs/estimates/README.md) | Written. The journeys show what is done |
| Web app | Started: [issue 002](docs/issues/002-first-running-slice.md). A race from Home to the finish works. The course and most screens are planned |
| Issues viewer tests and app tests | Available |
| Continuous integration and deployment | Planned. [What a host needs](docs/deployment.md) |

## Planned features

Only parts of speed entry, racing, live metrics and the simulator work yet. The [product brief](docs/project-brief.md) has the full details,
including why the app does not connect to a treadmill.

- **Live metrics:** speed, pace, distance, calories, heart rate and steps, each labelled with
  its source. Calories are always shown as an estimate.
- **Fitness band:** connects to a Brookstone Smart Health & Fitness Band over Bluetooth for live
  heart rate, steps and other activity data.
- **Speed entry:** the runner sets the speed shown on the treadmill's console with large, quick
  controls. The app works out pace and distance from it.
- **Simulator:** a mock band for development, tests and demos, labelled as simulated.
- **Racing:** a free run or a chosen distance, against simulated runners, ghosts of previous runs
  or both.
- **One course:** a single real place, modelled in detail from real map data. The place has not
  been chosen yet.
- **Music:** a playlist of YouTube links, played with or without the picture.
- **Progress:** weight and running performance over time, with export, import and delete.
- **Private and offline:** no account and no analytics. Data stays on the device, and everything
  except YouTube works offline after the first load.

**No treadmill connection:** the app does not connect to a treadmill. The owner's Echelon Stride
enforces security that prevents connectivity. The app cannot read, control or stop the belt: use
the treadmill's console and safety key, which always win.

## Prerequisites

- [Git](https://git-scm.com/downloads) and a macOS or Linux terminal. On Windows, use Git Bash.
- [Node.js](https://nodejs.org/) 24.15 or later (22.22.3 or later also works) with npm 10 or later. `npm ci` stops and
  names the version needed when yours is too old.
- Chromium for the tests, installed by the command under [Testing](#testing).

You need no account, treadmill, band or Blender to run the app. To connect a real band through Web Bluetooth, the app will
need Chrome or Edge. Blender 5.x will be needed only to rebuild the course and runner models.

## Getting started

Clone the repository:

```sh
git clone -c core.autocrlf=false https://github.com/QuinntyneBrown/telo-run.git
cd telo-run
```

The `-c core.autocrlf=false` option keeps line endings unchanged on Windows, which the check under
[Testing](#testing) needs. It makes no difference on a default macOS or Linux setup.

Then install and start the app:

```sh
npm ci
npm start
```

Open <http://localhost:4200>. Ctrl+C stops it, and `npm start -- --port 4300` uses another port.

`npm ci` installs the packages of the repository's tools and of `frontend/`. Running `npm ci` and `npm start` inside
`frontend/` does the same for the app alone.

To contribute, read the [product brief](docs/project-brief.md) and [AGENTS.md](AGENTS.md) next.

## Local development

The app is an Angular and TypeScript workspace in `frontend/`. It is a static site with no backend.

| Command, from `frontend/` | Purpose |
| --- | --- |
| `npm start` | Serve the app at <http://localhost:4200> and reload it on each change |
| `npm run build` | Write the production build to `dist/run/browser/` |
| `npm run format` | Format the files |

**Band:** open **Band** and press **Use the simulated band** to see a made-up heart rate during a run, labelled as simulated.
No hardware is needed. The app cannot connect to a real band yet.

To browse the epics and issues, run this from the repository root and open
<http://127.0.0.1:4321>. It needs no install, and Ctrl+C stops it:

```sh
npm run issues
```

The [issues guide](docs/issues/README.md) explains the viewer and how to add an issue.

## Testing

From the repository root, these run every required check of the issues viewer, the course, the mocks, the design system and the app:

```sh
npm ci
npx playwright install chromium
npm test
```

To run a part of the app's checks, use these from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run verify` | All of the checks below, side by side where possible |
| `npm test` | Unit tests |
| `npm run e2e` | Playwright browser tests, on a build served as static files |
| `npm run check` | Workspace rules, such as allowed imports. Needs `npm run build` first |
| `npm run lint` | Lint rules, styles and types |
| `npm run format:check` | Formatting |
| `npm run check:checkout` | Copy the tracked files, install them and start the app. It takes longer and needs the network, so `npm test` leaves it out |

Another check confirms that each agent instruction file still points to `AGENTS.md`. It prints nothing when every file is
correct:

```sh
for f in CLAUDE.md GEMINI.md .github/copilot-instructions.md .cursorrules .windsurfrules; do
  printf '@AGENTS.md\n' | cmp - "$f"
done
```

The [test rules](AGENTS.md#test-rules) apply to every change.

## Repository layout

| Path | Contents |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Shared instructions for all coding agents |
| [CLAUDE.md](CLAUDE.md), [GEMINI.md](GEMINI.md), [.github/copilot-instructions.md](.github/copilot-instructions.md), [.cursorrules](.cursorrules), [.windsurfrules](.windsurfrules) | One-line pointers to `AGENTS.md`; do not edit |
| [docs/](docs/) | Product brief, requirements, technical designs, issues, design link and other documents |
| [frontend/](frontend/) | The app: an Angular workspace with the application and six libraries in `frontend/projects/` |
| [tools/issues-viewer/](tools/issues-viewer/) | Local viewer for the issues, with its tests |
| [tools/mocks/](tools/mocks/) | Tests of the HTML mocks and their comparison with the design |
| [tools/design-system/](tools/design-system/) | Builder and tests of the design system's pages |
| [.agents/skills/](.agents/skills/) | Skills for Codex and other agents |
| [.claude/skills/](.claude/skills/) | The same skills for Claude Code |

[AGENTS.md](AGENTS.md#repository-structure) also lists the planned folders.

## Documentation

- [Product brief](docs/project-brief.md): goals, devices, racing, course, music, constraints and
  what counts as success
- Requirements: [high-level](docs/specs/L1.md), [detailed](docs/specs/L2.md), their
  [coverage of the brief](docs/specs/brief-coverage.md) and what is [uncertain](docs/specs/uncertain-requirements.md)
- [Technical designs](docs/detailed-designs/README.md): one for each feature, with an
  [architecture](docs/detailed-designs/architecture.md), a [test strategy](docs/detailed-designs/test-strategy.md)
  and [dependencies](docs/detailed-designs/dependencies.md)
- [User journeys](docs/journeys.md): what people do with the app, highest value first, with the
  [estimates](docs/estimates/README.md) behind them
- [Issues](docs/issues/README.md): how work is tracked, with the issue index
- [Definition of done](docs/definition-of-done.md): the steps that complete an issue
- [Agent instructions](AGENTS.md): conventions, issue tracking, definition of done and delivery
- [Designs](docs/designs.md): link to the Magic Patterns file, which needs an account with access
- [Mocks](docs/mocks/README.md): every screen and state as HTML. Open `docs/mocks/index.html`
- [Design system](docs/design-system/README.md): tokens, components and patterns. Open `docs/design-system/index.html`

## Contributing

[AGENTS.md](AGENTS.md) sets the rules for people and coding agents alike. In short:

1. Fetch the latest `main`.
2. For a software change, start from a numbered issue in [docs/issues/](docs/issues/README.md), not
   GitHub Issues. Documentation changes do not need an issue.
3. Write the acceptance test first and see it fail for the expected reason. Then write the code.
4. Keep each commit small, and complete the steps in the
   [definition of done](docs/definition-of-done.md) that apply.
5. Run the available checks. For documents, also check every path, link and command.
6. Push to `main`, then confirm that GitHub has your commit. Never force-push.

This workflow is for contributors with write access. There is no process for outside contributions
yet.

## Security

There is no private channel for reporting vulnerabilities yet. Please do not post the details of a
vulnerability in public.

## License

Telo Run is available under the [MIT License](LICENSE).

The skills come from
[Tutti](https://github.com/QuinntyneBrown/tutti/tree/e83b92fd05e8845a076bf3abd3ac275365aa8529),
also under the MIT License. Some skills name other copyright holders in their own files.
