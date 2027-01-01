// What the pattern pages say.
import { escape, frame, frames, sizesOf } from './parts.mjs';

const link = (id, name) => `<a href="../components/${id}.html">${name}</a>`;
const mock = (path, name) => `<a href="../../mocks/${path}.html">${name}</a>`;
const ol = (items) => `      <ol>\n${items.map((item) => `        <li>${item}</li>`).join('\n')}\n      </ol>`;
const ul = (items) => `      <ul>\n${items.map((item) => `        <li>${item}</li>`).join('\n')}\n      </ul>`;
const p = (text) => `      <p>${text}</p>`;
const pair = (good, bad) =>
  `      <div class="ds-dodont"><figure class="ds-do"><figcaption>${good}</figcaption></figure><figure class="ds-dont"><figcaption>${bad}</figcaption></figure></div>`;
const code = (text) => `      <pre><code>${escape(text)}</code></pre>`;

export const patterns = [
  {
    id: 'run-screen',
    name: 'The run',
    lead: 'From Start to the finish on one screen that never scrolls.',
    overview: p('Above the line is the course. Below it is everything that is yours. The screen keeps this order in every moment of a run, so that nobody has to search while running.'),
    when: ['Every screen from Start to the finish.', 'Pages for reading, such as Progress, have a menu and scroll.'],
    structure: `${ol([`${link('start-panel', 'Start')}: one press starts the last race again.`, `${link('countdown', 'Countdown')}: bring the belt up to speed.`, `${link('run-frame', 'Race')}: your block, the gap, the figures and the keys.`, `${link('run-panel', 'Panels')}: one press deeper, and back.`, `${link('result-header', 'Finish')}: what was special, then the details.`])}\n${frames(frame('pages/home/default', 'laptop', '1'), frame('pages/countdown/default', 'laptop', '2'), frame('pages/run/default', 'laptop', '3'), frame('dialogs/speed-panel/default', 'laptop', '4'), frame('pages/finish/default', 'laptop', '5'))}`,
    states: `${ul(['Paused: the course turns grey and Resume becomes the pink key.', 'No heart rate: a dash, and the reason.', 'The course does not load: a simple map, and the race goes on.', 'A question that ends the run is the only thing that may cover a runner.'])}\n${frames(frame('pages/run/paused', 'laptop', 'Paused'), frame('pages/run/error', 'laptop', 'Simple map'), frame('dialogs/end-run/default', 'laptop', 'End run'))}`,
    responsive: frames(frame('pages/run/default', 'phone'), frame('pages/run/default', 'tablet'), frame('pages/run/default', 'sideways'), frame('pages/run/default', 'tv')),
    accessibility: ['Keys are at least 64 px, and 56 px on a phone.', 'Passing and being passed are read out, and not every change of a number.', 'The focus stays on its key while numbers change.'],
    content: ['Name the console whenever the belt is meant.', 'One message at a time, one sentence long.'],
    'do-dont': pair('Keep the figures in the same place in every state', 'Ask something while the runner is running'),
    sources: [mock('pages/home/default', 'Home'), mock('pages/countdown/default', 'Countdown'), mock('pages/run/default', 'Run'), mock('pages/finish/default', 'Finish'), 'Requirement <a href="../../specs/L2.md">L2-112</a>'],
  },
  {
    id: 'forms',
    name: 'Forms',
    lead: 'Few fields, each with its name, and one button that says what it does.',
    overview: p('There are only small forms here: a weight, a height, a goal, a name. They stand in a dialog. Settings have no form: each one counts at once.'),
    when: ['When something must be typed and then saved together.', `For a setting, take a ${link('switch', 'switch')} or a ${link('choice-group', 'choice group')}.`],
    structure: `${ol([`The title names the task.`, `${link('text-field', 'Fields')} with their names above them.`, 'The button that saves comes first, then Cancel.'])}\n${code(`<form>
  <div class="fields">
    <div class="field">
      <label class="field__label" for="weight">Weight</label>
      <div class="field__box"><input id="weight" inputmode="decimal"><span class="field__unit">kg</span></div>
    </div>
  </div>
</form>`)}`,
    states: `${ul(['A problem is told after leaving a field or pressing the button, not while typing.', 'The focus goes to the first field with a problem, and what was typed stays.', 'While it saves, the button is busy. After saving the dialog closes and a toast says so.'])}\n${frames(frame('dialogs/add-weight/default', 'tablet', 'Default'), frame('dialogs/add-weight/invalid', 'tablet', 'Problem'), frame('notifications/weight-messages/success', 'tablet', 'Saved'))}`,
    responsive: sizesOf('dialogs/add-weight/invalid'),
    accessibility: ['Every field has a <code>label</code>. A hint inside the box never takes its place.', 'A problem is tied to its field and read out with it.', 'Enter sends the form.'],
    content: ['Name fields after the thing: “Weight”.', 'A problem says what is allowed: “Enter a weight from 25 to 300 kg.”'],
    'do-dont': pair('Fill in what is known, such as the date of today', 'Mark fields as required: ask only for what is needed'),
    sources: [mock('dialogs/add-weight/default', 'Add a weight'), mock('dialogs/settings-height-and-weight/default', 'Height and weight'), mock('dialogs/goal-weight/default', 'Goal weight'), mock('dialogs/rename-entry/default', 'Rename an entry')],
  },
  {
    id: 'feedback',
    name: 'Feedback and waiting',
    lead: 'Show at once that a press counted, and never leave a screen empty.',
    overview: p('Each wait has the smallest sign that tells enough.'),
    when: [`A press that takes a moment: a ${link('spinner', 'spinner')} in its button.`, `Content of a known shape: a ${link('skeleton', 'skeleton')}.`, `A known share, such as an import: a ${link('progress-bar', 'progress bar')}.`, `The course loads: a ${link('note', 'note')}, and the race can start.`, `Something was done: a ${link('toast', 'toast')}.`],
    structure: ['The sign stands where the result will be.', 'Title and menu stay in place.', 'A wait that can be stopped has Cancel beside it.'],
    states: frames(frame('pages/weight/loading', 'tablet', 'Skeleton'), frame('pages/band/connecting', 'tablet', 'Busy button'), frame('dialogs/import-data/busy', 'tablet', 'Known share'), frame('notifications/music-messages/success', 'tablet', 'Done')),
    responsive: frames(frame('pages/weight/loading', 'phone'), frame('pages/weight/loading', 'laptop')),
    accessibility: ['Waiting content stands in <code>role="status"</code> with hidden words.', 'A busy button keeps the focus and has <code>aria-busy</code>.', 'With reduced motion nothing turns or shimmers, and the words remain.'],
    content: ['Say what is happening: “Connecting”.'],
    'do-dont': pair('Let the runner start before everything has loaded', 'Cover the whole page with a spinner'),
    sources: [mock('pages/home/loading', 'Home, loading'), mock('pages/weight/loading', 'Weight, loading'), mock('pages/band/connecting', 'Band, connecting'), mock('dialogs/import-data/busy', 'Import'), mock('dialogs/delete-data/busy', 'Delete')],
  },
  {
    id: 'empty-error',
    name: 'Empty and broken',
    lead: 'Say what is so, what still works and what to do next.',
    overview: p('Nothing here yet, something did not work, or the page does not exist: each has one answer, in the same order.'),
    when: [`Nothing was saved yet: an ${link('empty-state', 'empty state')}.`, `One part failed: a ${link('note', 'note')} where it would be.`, `A field is wrong: a problem under the ${link('text-field', 'field')}.`, `The whole page failed: a ${link('error-page', 'page problem')}.`],
    structure: ol(['What happened, in words without blame.', 'What still works, or that the data is safe.', 'One button with the way out.']),
    states: frames(frame('pages/progress/empty', 'tablet', 'Empty'), frame('pages/home/error', 'tablet', 'A part failed'), frame('pages/band/error', 'tablet', 'The band did not answer'), frame('pages/problems/error', 'tablet', 'The page failed')),
    responsive: sizesOf('pages/progress/empty'),
    accessibility: ['A problem is read out with <code>role="alert"</code>.', 'An icon and words say it, not only red.'],
    content: ['“The course did not load. You can still race, with a simple map instead.”', 'The details are in the log under Safety and help, not in the message.'],
    'do-dont': pair('Offer the next best thing', 'Show a code, or “Something went wrong” alone'),
    sources: [mock('pages/progress/empty', 'Progress, empty'), mock('pages/runs/empty', 'Runs, empty'), mock('pages/home/error', 'Home, error'), mock('pages/band/error', 'Band, error'), mock('pages/problems/default', 'Problems')],
  },
  {
    id: 'navigation',
    name: 'Getting around',
    lead: 'Five places, and everything else one step deeper.',
    overview: p('The app opens on Run, ready to start. The menu has five places. Details open in the page, so there is little to go back from.'),
    when: [`The five places: the ${link('app-bar', 'app bar')}.`, `Pages inside Progress: the ${link('sub-navigation', 'sub-navigation')}.`, `Details of a page: ${link('disclosure', 'one step deeper')}.`, 'Safety, help and privacy: the foot of the page.'],
    structure: `${ol([`${link('skip-link', 'Skip link')}`, 'Bar with the logo and the menu', 'One <code>main</code> with one <code>h1</code>', 'Foot'])}\n${code(`<div class="telo"><div class="page page--nav">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="bar">…<nav class="bar__nav" aria-label="Main">…</nav></header>
  <main class="main" id="main"><div class="head"><div class="head__text"><h1>Music</h1></div></div>…</main>
  <footer class="foot">…</footer>
</div></div>`)}`,
    states: ['The current page has a pink foot and <code>aria-current="page"</code>.', 'During a run there is no menu. Leaving a run asks first.'],
    responsive: sizesOf('pages/music/default'),
    accessibility: ['The first Tab shows the skip link.', 'A new page sets the focus on its content, and its title is read out.', 'Back in the browser does what it says.'],
    content: ['A place has one word.', 'A title says what is new: “44 s faster per km”.'],
    'do-dont': pair('Open details in the page', 'Hide the menu behind a button with three lines'),
    sources: [mock('pages/home/default', 'Home'), mock('pages/progress/default', 'Progress'), mock('pages/settings/default', 'Settings'), mock('dialogs/leave-run/default', 'Leave the run')],
  },
  {
    id: 'dialogs',
    name: 'Dialogs and panels',
    lead: 'A dialog asks. A panel informs. Neither comes without a press.',
    overview: p('A dialog takes over the page for one task. A run panel lies over a part of the course, and Pause stays free.'),
    when: [`A task or a question that must be answered: a ${link('dialog', 'dialog')}.`, `Details during a run: a ${link('run-panel', 'run panel')}.`, `Where a number comes from: the ${link('question', 'small panel')}.`, `Details on a page: ${link('disclosure', 'one step deeper')}.`],
    structure: ol(['A title, and Close at its right.', 'The content, which scrolls when it must.', 'The buttons, with the next move first.']),
    states: `${ul(['Deleting everything asks twice: first what goes, then that it cannot be undone.', 'While it works, the button is busy and the dialog stays.'])}\n${frames(frame('dialogs/delete-data/default', 'tablet', 'What goes'), frame('dialogs/delete-data/confirm', 'tablet', 'The last question'), frame('dialogs/delete-data/busy', 'tablet', 'Busy'), frame('dialogs/more-panel/default', 'tablet', 'A run panel'))}`,
    responsive: frames(frame('dialogs/youtube-consent/default', 'phone'), frame('dialogs/youtube-consent/default', 'laptop'), frame('dialogs/more-panel/default', 'phone')),
    accessibility: ['A dialog holds the focus. A panel does not, because Pause must stay within reach.', 'Esc closes both and changes nothing.', 'The focus goes back to what opened it.'],
    content: ['Ask in the title, and answer with the buttons: “Play from YouTube?”, “Continue with YouTube”, “No music”.'],
    'do-dont': pair('Put the focus on the safe button before something is deleted', 'Ask “Are you sure?” with Yes and No'),
    sources: [mock('dialogs/delete-data/confirm', 'Delete everything'), mock('dialogs/youtube-consent/default', 'YouTube'), mock('dialogs/end-run/default', 'End run'), mock('dialogs/more-panel/default', 'More'), mock('dialogs/field-panel/default', 'The whole field')],
  },
  {
    id: 'data',
    name: 'Lists, tables and charts',
    lead: 'The result first, then the numbers behind it.',
    overview: p('A page of numbers opens with one sentence and one chart. Tables and lists are one step deeper.'),
    when: [`How something changed: a ${link('chart', 'chart')}.`, `Numbers to compare: a ${link('table', 'table')}.`, `Things to open: a ${link('list', 'list')}.`, `A few numbers of one run: ${link('figures', 'figures')}.`],
    structure: ol(['A title with the result: “44 s faster per km”.', 'One chart with its last value.', 'More, with the table of the same values.']),
    states: frames(frame('pages/progress/default', 'laptop', 'First look'), frame('pages/progress/table', 'laptop', 'One step deeper'), frame('pages/progress/empty', 'laptop', 'Empty'), frame('pages/weight/loading', 'laptop', 'Loading')),
    responsive: sizesOf('pages/results/details'),
    accessibility: ['Every chart has a table with the same values.', 'Points can be reached with the keyboard.', 'Lines are told apart by a name, not only by their colour.'],
    content: ['Say what changed and since when.', 'Mark values that were not measured.'],
    'do-dont': pair('Show one thing in one chart', 'Open a page with a table'),
    sources: [mock('pages/progress/default', 'Progress'), mock('pages/weight/default', 'Weight'), mock('pages/runs/default', 'Runs'), mock('pages/results/details', 'Results, details')],
  },
  {
    id: 'notifications',
    name: 'Messages',
    lead: 'The right message in the right place, and never more than one during a run.',
    overview: p('A message stands as near as it can to what it is about, and interrupts as little as it can.'),
    when: [`Something was done: a ${link('toast', 'toast')}, with Undo after removing.`, `Something about this page: a ${link('note', 'note')}.`, `News during a run: a ${link('run-message', 'message over the course')}.`, `A question: a ${link('dialog', 'dialog')}.`],
    structure: ['What happened, then what it means, then one or two buttons.'],
    states: `${ul(['Undo is offered for 8 seconds.', 'A note goes when its reason goes.', 'A message during a run goes by itself, unless something must be done. At least 5 seconds pass between two.'])}\n${frames(frame('notifications/music-messages/removed', 'tablet', 'Undo'), frame('notifications/home-messages/update-ready', 'tablet', 'A note'), frame('notifications/run-messages/info', 'tablet', 'During a run'))}`,
    responsive: sizesOf('notifications/music-messages/success'),
    accessibility: ['<code>role="status"</code> waits for a pause. <code>role="alert"</code> does not, and is only for what must be done now.', 'A message never takes the focus.', 'Everything it says can be found again on a page.'],
    content: ['One or two short sentences.', 'The button names what it does: “Undo”, “Update now”.'],
    'do-dont': pair('Let the runner finish before telling about an update', 'Celebrate every kilometre'),
    sources: [mock('notifications/home-messages/update-ready', 'Home'), mock('notifications/music-messages/success', 'Music'), mock('notifications/run-messages/info', 'Run'), mock('notifications/weight-messages/deleted', 'Weight'), 'All ten are in <a href="../../mocks/index.html">the mocks</a>'],
  },
  {
    id: 'content-tone',
    name: 'Words and tone',
    lead: 'Calm, plain and honest, also when a race went badly.',
    overview: p('The page <a href="../foundations/content.html">Words</a> has the rules. This one shows them in use.'),
    when: ['Every title, button, message and name.'],
    structure: ul(['<b>Title</b>: the result or the question.', '<b>Button</b>: the verb and the thing.', '<b>Problem</b>: what happened, what still works, what to do.', '<b>Number</b>: value, unit, source.']),
    states: ul(['<b>Won</b>: “You passed Mateo”.', '<b>Empty</b>: “No runs yet”.', '<b>Waiting</b>: “Opening Telo Run”.', '<b>Broken</b>: “The band did not answer”.']),
    responsive: ['The words are the same on every screen. Only the unit or the source may move one step deeper.'],
    accessibility: ['What only the eyes can see is also said in words: “You have run 63 percent of it.”', 'Buttons name their thing: “Delete the weight from Today”.'],
    content: ['Never say that the app controls the belt.', 'Never call an estimate a measurement.', 'Give no advice about health.'],
    'do-dont': pair('“Slow the belt at the console, then walk for a while”', '“We are stopping your treadmill”'),
    sources: [mock('pages/results/default', 'Results'), mock('pages/band/error', 'Band'), mock('dialogs/calories-source/default', 'Calories'), '<a href="../../project-brief.md">Project brief</a>'],
  },
];
