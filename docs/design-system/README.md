# Telo Run design system

The tokens, components and patterns of the [approved design](../designs.md), taken from [the mocks](../mocks/README.md). Open
[index.html](index.html) in a browser to look around. Nothing needs to be installed or built. The button Night shows the other theme.

The design is locked, so the system records what was approved and changes nothing that is seen.

| File | Contents |
| --- | --- |
| [tokens/tokens.css](tokens/tokens.css) | Every token, by day and at night. The only place for a value |
| [tokens/tokens.json](tokens/tokens.json) | The same tokens in the Design Tokens Community Group format |
| [tokens/contrast-pairs.json](tokens/contrast-pairs.json) | Colours that meet on a screen, with the contrast they need |
| [assets/components.css](assets/components.css) | Every component |
| [assets/fonts/](assets/fonts/) | Archivo, under the [SIL Open Font License 1.1](assets/fonts/OFL.txt) |
| `assets/ds.css`, `assets/ds.js`, `assets/examples.css` | Only for these pages. Not part of Telo Run |

The mocks load the tokens and components from here and hold no values of their own.

## Use it

1. Link `tokens/tokens.css`, then `assets/components.css`, and put the page in an element with the class `telo`.
2. Copy the markup of an example. Each component page has it under HTML.
3. Name a colour by its role, such as `--color-fg-muted`. Never use `--palette-*` in a component.
4. For night, set `data-theme="dark"` on the page. Without it the device decides.

## Foundations

<!-- foundations:start -->

| Page | Covers |
| --- | --- |
| [Colour](foundations/color.html) | White, near-black, neutral grey, and one pink that means you. |
| [Typography](foundations/typography.html) | Archivo, in two widths: normal for words, narrow for numbers. |
| [Spacing](foundations/spacing.html) | Eight steps on a grid of 4 px. |
| [Layout](foundations/layout.html) | One column, two when there is space, and a run that fills the screen. |
| [Elevation](foundations/elevation.html) | The page is flat. One shadow, for what floats over it. |
| [Shape](foundations/shape.html) | Small corners for small things, larger ones for dialogs. Your block has none. |
| [Motion](foundations/motion.html) | The course moves. The rest answers quickly and then stands still. |
| [Icons](foundations/iconography.html) | Lines from Lucide, always with a word. Only a few stand alone. |
| [Themes](foundations/theming.html) | Day and night. The device decides until you choose. |
| [Screens](foundations/responsive.html) | From a phone of 320 px to a TV, upright and sideways. |
| [Accessibility](foundations/accessibility.html) | Everyone can race: by touch, by keyboard, by ear, and while moving. |
| [Words](foundations/content.html) | Short, plain and honest. You read them while running. |

<!-- foundations:end -->

## Components

<!-- components:start -->

| Component | Group | Variants and states | Mocks |
| --- | --- | --- | --: |
| [Button](components/button.html) | Actions | Default, next move, quiet, problem, delete, icon, full width, 52 and 84 px; hover, pressed, focus, off, busy, chosen | 386 |
| [Start choice](components/start-choice.html) | Actions | Three speeds; hover, pressed, focus | 6 |
| [Link](components/link.html) | Actions | In text, in a list; rest, focus | 1 |
| [One step deeper](components/disclosure.html) | Actions | With and without a second line; closed, open, focus | 149 |
| [Text field](components/text-field.html) | Inputs | Text, number with unit, date, list; empty, filled, focus, problem | 53 |
| [Choice group](components/choice-group.html) | Inputs | With and without a second line; chosen, off, focus | 54 |
| [Checkbox](components/checkbox.html) | Inputs | With detail and value; free, ticked, off, focus | 6 |
| [Switch](components/switch.html) | Inputs | On, off, focus | 13 |
| [Speed control](components/speed-control.html) | Inputs | During a run, on the start page, whole speeds; set, no speed, chosen, paused | 167 |
| [App bar](components/app-bar.html) | Navigation | At the top, at the foot of a phone, page foot; current page, pointer, focus | 256 |
| [Sub-navigation](components/sub-navigation.html) | Navigation | Current page, focus | 68 |
| [Skip link](components/skip-link.html) | Navigation | Hidden, focus | 407 |
| [Page layout](components/page-layout.html) | Layout | Page, narrow page, title, stack, row, split, panel, long text | 407 |
| [Race page](components/race-setup.html) | Layout | One and two columns; picture, no picture yet | 24 |
| [Run screen](components/run-frame.html) | Race | Home, countdown, race, paused, finish; phone, sideways, upright, TV | 187 |
| [Course](components/course-scene.html) | Race | Eight cameras, ghost, simple map, paused, waiting | 231 |
| [Message during a run](components/run-message.html) | Race | News, with a button, finish | 41 |
| [Course line](components/course-line.html) | Race | Start, on the way, finish; others on it | 231 |
| [Your block](components/place-block.html) | Race | Place, distance, as a button, as a result | 176 |
| [Run figure](components/stat.html) | Race | Main, gap, close to the next runner, small, without signal | 151 |
| [Countdown](components/countdown.html) | Race | Start, resume; one digit at a time | 13 |
| [Start](components/start-panel.html) | Race | First run, ready, change, notes over the course | 36 |
| [Run panel](components/run-panel.html) | Race | Panel, strip; open, scrolls | 42 |
| [Source of a number](components/question.html) | Race | Over the course, inside a panel | 5 |
| [The field](components/field-list.html) | Race | Runners, a past run, you | 12 |
| [Music player](components/player.html) | Race | In the run, on the page; playing, paused, unavailable | 21 |
| [Result](components/result-header.html) | Race | At the finish, on the result page; with and without a place | 54 |
| [Figures](components/figures.html) | Data | With source, with unit | 50 |
| [Source label](components/source-label.html) | Data | Label, button | 182 |
| [List](components/list.html) | Data | Link rows, rows with buttons, plain | 68 |
| [Playlist entry](components/playlist-entry.html) | Data | First, middle, last; a button off, unavailable | 9 |
| [Table](components/table.html) | Data | Result with your row, two columns, with keys | 15 |
| [Chart](components/chart.html) | Data | Line, points, with tip; as a table | 36 |
| [Band state](components/connection-state.html) | Data | Not connected, connecting, connected, simulated, lost | 22 |
| [Steps](components/steps.html) | Data | Numbered | 10 |
| [Tag](components/tag.html) | Data | Default, simulated | 0 |
| [Keyboard key](components/keyboard-key.html) | Data | In a table | 1 |
| [Log](components/log.html) | Data | Filled, scrolls | 4 |
| [Note](components/note.html) | Feedback | Information, good news, warning, problem; with and without a button | 66 |
| [Toast](components/toast.html) | Feedback | With action, with Undo, closes | 18 |
| [Dialog](components/dialog.html) | Feedback | Form, question, delete; default, problem, busy | 57 |
| [Empty state](components/empty-state.html) | Feedback | With one or two actions | 5 |
| [Page problem](components/error-page.html) | Feedback | Not found, broken, opening | 6 |
| [Skeleton](components/skeleton.html) | Feedback | Chart, rows | 9 |
| [Spinner](components/spinner.html) | Feedback | In a button | 4 |
| [Progress bar](components/progress-bar.html) | Feedback | Share known, opening | 3 |
| [Logo](components/logo.html) | Brand | With and without name, moving | 256 |

<!-- components:end -->

## Patterns

<!-- patterns:start -->

| Pattern | Covers |
| --- | --- |
| [The run](patterns/run-screen.html) | From Start to the finish on one screen that never scrolls. |
| [Forms](patterns/forms.html) | Few fields, each with its name, and one button that says what it does. |
| [Feedback and waiting](patterns/feedback.html) | Show at once that a press counted, and never leave a screen empty. |
| [Empty and broken](patterns/empty-error.html) | Say what is so, what still works and what to do next. |
| [Getting around](patterns/navigation.html) | Five places, and everything else one step deeper. |
| [Dialogs and panels](patterns/dialogs.html) | A dialog asks. A panel informs. Neither comes without a press. |
| [Lists, tables and charts](patterns/data.html) | The result first, then the numbers behind it. |
| [Messages](patterns/notifications.html) | The right message in the right place, and never more than one during a run. |
| [Words and tone](patterns/content-tone.html) | Calm, plain and honest, also when a race went badly. |

<!-- patterns:end -->

## Common components that Telo Run does not have

Most design systems have these. The approved design has no such part, and none was invented. Use what stands beside it.

| Component | In Telo Run |
| --- | --- |
| Radio group, select | [Choice group](components/choice-group.html): every option is in sight. The styles of a native `select` in a [text field](components/text-field.html) are kept, and no screen shows one |
| Text area | None: nothing asks for long text |
| Menu that opens | [One step deeper](components/disclosure.html) or the [run panel](components/run-panel.html) |
| Side menu, breadcrumb | [App bar](components/app-bar.html): five places, one level deep |
| Tabs | [Sub-navigation](components/sub-navigation.html), because each has its own address |
| Pages of a list | None: [lists](components/list.html) show everything or open further |
| Card | [Page layout](components/page-layout.html) has one panel. Content stands on the page |
| Tooltip | [Source of a number](components/question.html). Only a [chart](components/chart.html) has a tip |
| Divider | The lines of a [list](components/list.html) |
| Description list | [Figures](components/figures.html) |
| Avatar | None: runners are named |
| Badge, chip | [Source label](components/source-label.html) and [band state](components/connection-state.html) |
| Banner, inline message | [Note](components/note.html), and the problem under a [text field](components/text-field.html) |

## What was changed and what was kept

| Found | Decision |
| --- | --- |
| Short names such as `--you`, and raw values in the styles | Every colour and the repeated sizes now have a token named after their meaning. The mocks keep the short names as references |
| Two names for the same white, and tokens that nothing used | Merged or removed |
| Ten classes that nothing used | Removed |
| The class `of` | Written as `place__of`, as the markup has it |
| One-off weights (500, 550, 560, 720, 740), widths and line heights, and sizes off the 4 px grid | Kept in the components. Rounding them would change what is seen |
| Eight weights and four corners, more than most systems have | Kept, for the same reason |
| `color-scheme: normal` at night | Kept. So the browser draws the calendar button of a date field for day, and it is hard to see at night |
| The focus ring of Close is cut off at the bottom in a run panel | Kept. Changing this or the calendar button needs the approval of the owner, because the design is locked |
| Two faults on a run at 360 px | Kept. [Issue 005](../issues/005-narrow-phone-run-screen.md) corrects the design first |
| The app's own `tokens.scss` holds first values | Left alone. The issues that build the screens replace them with these tokens |

## Still to check

For every component: a screen reader, a person who runs, a real phone, tablet and TV, and browsers other than Chromium.

<!-- open:start -->

| Component | Still to check |
| --- | --- |
| [Button](components/button.html) | Its looks under the pointer and while pressed come from the approved styles: no approved picture shows them |
| [Start choice](components/start-choice.html) | Its looks under the pointer and while pressed come from the approved styles: no approved picture shows them |
| [Text field](components/text-field.html) | The calendar button is hard to see at night: the owner decides; iOS and Android draw their own date picker |
| [Choice group](components/choice-group.html) | An option that is off comes from the approved styles: no screen shows one |
| [Speed control](components/speed-control.html) | The key that runs past the edge at 360 px (issue 005); presses at running pace on a real tablet |
| [App bar](components/app-bar.html) | Its looks under the pointer and while pressed come from the approved styles: no approved picture shows them |
| [Run screen](components/run-frame.html) | The two faults at 360 px (issue 005); reading from a metre away; a TV that cuts off its edges |
| [Course](components/course-scene.html) | The live 3D course against the approved pictures, in the issues that build it |
| [Message during a run](components/run-message.html) | When a screen reader reads it out during a race |
| [Course line](components/course-line.html) | Dots that lie over each other in a close race, with live runners |
| [Run figure](components/stat.html) | Figures that run together at 360 px (issue 005) |
| [Run panel](components/run-panel.html) | The cut focus ring of Close: the owner decides |
| [Music player](components/player.html) | The real player of YouTube in this space: the mocks draw a stand-in |
| [Playlist entry](components/playlist-entry.html) | The look of the entry that plays: no screen shows it |
| [Chart](components/chart.html) | Its points with a screen reader |
| [Band state](components/connection-state.html) | A real band: the mocks show the simulated one |
| [Tag](components/tag.html) | Whether it can go: the owner decides |
| [Dialog](components/dialog.html) | The wide dialog: no screen shows it |

<!-- open:end -->

## Checks

On 1 January 2027, with Chromium 161 on macOS:

| Check | Result |
| --- | --- |
| `check_design_system.py`: structure, sections, colours, labels and links | 69 pages, 47 components, 9 patterns: 0 errors, 0 warnings |
| `check_contrast.py`: 35 pairs by day and at night | 70 passed, 0 failed |
| `check_mocks.py`, after the mocks moved to these files | 48 screens, 407 mocks, 0 errors, 0 warnings |
| All 407 mocks before and after the move, by day and at night at 360 × 800, 768 × 1024 and 1280 × 800, and in five more views | The same, but for rounding in the browser of at most 7 of 255 levels |
| `npm run mocks:compare`: 2,442 pictures against the approved design | 2,429 have zero differing pixels. 13 have another fingerprint than the pinned one, and 23 had before the move. The row above shows that the move did not cause it, and the [mocks](../mocks/README.md#the-pinned-reference) explain the rounding behind such differences |
| Every page by day and at night at 360 and 1280 px | No sideways scrolling, no problem found by axe (WCAG 2.2 AA), every shown contrast passes |
| Screenshots of the index, Colour and several components by day at 1280 px and at night at 360 px | Looked at and corrected |

## Update

Change `tokens.css` or `components.css`, and the words of the pages in [tools/design-system/content/](../../tools/design-system/content/).
The pages are written by a script that cuts every example out of a mock, so never edit them by hand. Then run this from the repository root:

```sh
python3 .agents/skills/extracting-design-systems/scripts/tokens_to_json.py docs/design-system/tokens/tokens.css
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css
npm run design-system
python3 .agents/skills/extracting-design-systems/scripts/check_design_system.py docs/design-system
npm run test:design-system
npm run mocks:compare
```

The approved design is corrected first, then these files, then the app.
