// What to do and what not, for every component: a good example, a bad one, and again.
// The good examples are cut out of the mocks. The bad ones are the same parts with one mistake made on purpose.
import { from, over, page, run, shot } from './parts.mjs';

const form = 'dialogs/add-weight/default';
const wrong = 'dialogs/add-weight/invalid';
const race = 'pages/run/default';
const setup = 'pages/race-setup/distance';
const say = (edit) => run(from('notifications/run-messages/info', '.run__say', { drop: ['.btn'], ...edit, set: { style: 'position: static; max-width: 100%' } }));
const ask = (mock, edit) => run(from(mock, '.ask', { ...edit, set: { style: 'position: static; width: auto' } }));
const words = (text) => `<p>${text}</p>`;
const card = (html) => `<div class="panel">${html}</div>`;
const entries = (html) => page(`<ul>${html}</ul>`);
/** The rows of a table that an example does not need. */
const rest = ['tbody tr:nth-child(n+5)'];
const heart = (edit) => run(from(race, '.nums .stat:last-child', edit));

/** Components whose examples need the whole width, one under the other. */
export const wideExamples = new Set(['app-bar', 'playlist-entry', 'run-frame', 'run-message', 'run-panel', 'speed-control', 'start-choice', 'start-panel', 'sub-navigation']);

/** [what is right, its words, what is wrong, its words] */
export const doDont = {
  button: [
    [from(form, '.dialog__acts'), 'One pink button, named after what it does', from(form, '.dialog__acts', { on: '.btn:not(.btn--go)', set: { class: 'btn btn--go' } }), 'Two pink buttons side by side: nobody knows which is next'],
    [from('dialogs/delete-data/confirm', '.dialog__acts'), 'Say on the button what will happen', from(form, '.dialog__acts', { swap: { '.btn:nth-child(1)': 'Yes', '.btn:nth-child(2)': 'No' } }), 'Yes and No: without the question above, they say nothing'],
  ],
  'start-choice': [
    [run(from('pages/home/empty', '.starts')), 'Start with one press', page(from(form, '.field', { swap: { '.field__label': 'Your speed', '.field__unit': 'km/h' }, on: 'input', set: { value: '', 'aria-label': 'Your speed' } })), 'Ask for a speed in a form before the first run'],
    [run(from('pages/home/empty', '.starts', { keep: 1 })), 'Give the pace and its speed', run(from('pages/home/empty', '.starts', { keep: 1, drop: ['b', '.sr'] })), 'Only the pace: the runner cannot know what to set on the console'],
  ],
  link: [
    [from('dialogs/youtube-consent/default', '.links', { keep: 1 }), 'The name of the page', from('dialogs/youtube-consent/default', '.links', { keep: 1, swap: { a: 'Click here' } }), '“Click here” does not say where it goes'],
    [from('dialogs/youtube-consent/default', '.links'), 'A line under every link', from('dialogs/youtube-consent/default', '.links', { on: 'a', all: true, set: { style: 'text-decoration: none' } }), 'A link without its line looks like text'],
  ],
  disclosure: [
    [page(from('pages/race-setup/default', '.deeper')), 'Say what is set', page(from('pages/race-setup/default', '.deeper', { swap: { '.deeper__btn > span': 'Distance and speed<small>Press to change your distance and speed</small>' } })), 'Explain the row instead: what is set stays unknown'],
    [page(from('pages/band/error', '.note')), 'Tell a problem in sight', page(from('pages/band/default', '.deeper', { swap: { '.deeper__btn > span': 'Band<small>1 problem</small>' } })), 'Hide a problem or the next move in a closed row'],
  ],
  'text-field': [
    [page(from(wrong, '.field--bad')), 'Keep the value and say what is allowed', page(from(wrong, '.field--bad', { drop: ['.field__error'] })), 'Show a problem only with a red edge'],
    [page(from(form, '.field')), 'The name above the box, and the unit in it', page(from(form, '.field', { drop: ['.field__label', '.field__unit'], on: 'input', set: { value: '', placeholder: 'Weight in kg', 'aria-label': 'Weight in kg' } })), 'The name as a hint inside: it is gone once you type'],
  ],
  'choice-group': [
    [page(from('pages/settings/you', '.pick')), 'Show two to eight options', page(from('pages/settings/you', '.pick', { swap: { '.pick__legend': 'Show weight' }, each: { '.pick__opt': ['Yes', 'No'] } })), 'Use it for on and off: take a switch'],
    [page(from(setup, '.pick', { keep: 5 })), 'Two or three words for each option', page(from(setup, '.pick', { keep: 3, each: { '.pick__opt': ['Run one whole lap around the lake', 'Run until you have done one mile'] } })), 'Sentences: too much to read, and the rows break'],
  ],
  checkbox: [
    [page(from('pages/race-setup/ghost-chosen', '.check')), 'Make the whole row press the box', page(from('pages/race-setup/ghost-chosen', '.check', { swap: { '.item__main': '<span class="item__title">Show weight</span>' }, drop: ['strong'] })), 'Use it for a setting that counts at once: take a switch'],
    [page(from('pages/race-setup/free-ghosts', 'li:nth-child(2) .check')), 'Name the run with its day, distance and time', page(from('pages/race-setup/free-ghosts', '.check', { swap: { '.item__main': '<span class="item__title">Run 14</span>' }, drop: ['strong'] })), 'A number: nobody remembers which run that was'],
  ],
  switch: [
    [page(from('pages/settings/you', '.toggle')), 'It counts at once', page(`<div class="stack">${from('pages/settings/you', '.toggle')}${from(form, '.btn--go', { text: 'Save' })}</div>`), 'Add a Save button beside it'],
    [page(from('pages/settings/app', '.toggle')), 'Name what is on', page(from('pages/settings/you', '.toggle', { swap: { strong: 'Hide weight' }, drop: ['small'] })), 'Name what is off: on would then mean hidden'],
  ],
  'speed-control': [
    [run(from(race, '.keys__pause')), 'Pause the run: that is what the app can do', run(from(race, '.keys__pause', { swap: { span: 'Stop the belt' } })), 'Write Stop or Slow down on a key: the app cannot do that'],
    [page(from(setup, '.speed')), 'Big steps that are hit while running', page('<input type="range" aria-label="Speed" min="1" max="20" value="10" style="width: 100%">'), 'A slider: too fine for a moving hand'],
  ],
  'app-bar': [
    [page(from('pages/settings/default', '.bar__nav')), 'Show an icon and a word', page(from('pages/settings/default', '.bar__nav', { on: '.bar__link > span', all: true, set: { class: 'sr' } })), 'Icons alone: a guess at every press'],
    [page(from('pages/home/default', '.bar')), 'Keep to five places', page(from('pages/settings/default', '.bar__nav', { copy: { '.bar__link:first-child': ['Races', 'Friends'] } })), 'Add more places: put them one step deeper'],
  ],
  'sub-navigation': [
    [page(from('pages/weight/default', '.subnav')), 'Use it for pages of one place', page(from('pages/weight/default', '.subnav', { each: { a: ['Table', 'Chart', 'Both'] } })), 'Switch a part of a page with it: take a choice group'],
    [page(from('pages/progress/default', '.subnav')), 'Two or three words at most', page(from('pages/progress/default', '.subnav', { each: { a: ['An overview of your progress', 'All your runs and your best times', 'Your weight and your goal'] } })), 'Long names: the row breaks, also on a wide screen'],
  ],
  'skip-link': [
    [`<div class="stack">${from('pages/home/default', '.skip-link', { set: { style: 'position: static; clip-path: none; justify-self: start' } })}${from('pages/home/default', '.bar__home')}</div>`, 'Make it the first link of the page', `<div class="stack">${from('pages/home/default', '.bar__home')}${from('pages/home/default', '.skip-link', { set: { style: 'position: static; clip-path: none; justify-self: start' } })}</div>`, 'Put it behind the menu that it should jump over'],
    [from('pages/home/default', '.skip-link', { set: { style: 'position: static; clip-path: none' } }), 'Say where it goes', from('pages/home/default', '.skip-link', { text: 'Skip', set: { style: 'position: static; clip-path: none' } }), '“Skip” alone does not say what'],
  ],
  'page-layout': [
    [page(from('pages/progress/default', '.head')), 'Let the title say what is new', page(from('pages/progress/default', '.head', { swap: { h1: 'Progress' }, into: { '.head__text': '<p class="lede">On this page you can see how your running has changed over time.</p>' } })), 'Explain the page under its title'],
    [page(from('pages/results/details', '.figures', { keep: 2 })), 'Let content stand on the page', page(card(card(from('pages/results/details', '.figures', { keep: 2 })))), 'Put panels into panels'],
  ],
  'race-setup': [
    [page(from('pages/race-setup/default', '.btn--full')), 'Keep Start in sight', page(from('pages/race-setup/default', '.deeper', { swap: { '.deeper__btn > span': 'Ready?<small>Start is in here</small>' } })), 'Put Start one step deeper'],
    [shot('pages/race-setup/default', '.setup__place'), 'Let the picture show the place', over(shot('pages/race-setup/default', '.setup__place'), '<h3>5 km race</h3>', 'left: 20%; top: 40%'), 'Write over the picture'],
  ],
  'run-frame': [
    [shot(race, '.run__main'), 'Keep everything that is yours below the line', over(shot(race, '.run__main'), from(race, '.nums', { set: { style: 'font-size: 14px' } }), 'left: 34%; top: 22%'), 'Lay figures over the runners'],
    [shot(race, '.band'), 'Numbers first, and a word under each', over(shot(race, '.band'), words('You are 4.2 seconds behind Mateo and have 1.84 kilometres left to run.'), 'left: 18%; top: 22%; right: 4%'), 'A sentence that must be read while running'],
  ],
  'course-scene': [
    [shot('pages/run/ghost', '.run__scene'), 'Name only your past run', over(shot(race, '.run__scene'), '<b>Amara</b> <b>Mateo</b> <b>Ingrid</b>', 'left: 38%; top: 26%'), 'Put names and figures over the runners'],
    [shot('pages/run/error', '.run__scene'), 'Show the simple map when the course does not load', page('<div style="height: 120px; background: var(--color-scene-empty)"></div>'), 'Leave the place of the course empty'],
  ],
  'run-message': [
    [say({ swap: { span: 'You passed Mateo' } }), 'One fact, and one message at a time', `<div class="stack">${say({ swap: { span: 'You passed Mateo' } })}${say({ swap: { span: 'Half way' } })}</div>`, 'Two at once: the runner reads neither'],
    [say({ swap: { span: 'Slow the belt at the console, then walk for a while' } }), 'Name the console when the belt is meant', say({ swap: { span: 'Slowing down now' } }), 'Let it sound as if the app moves the belt'],
  ],
  'course-line': [
    [shot(race, '.line'), 'Keep pink for what you have run', over(shot(race, '.line'), '<span class="line__you" style="position: static; display: block; translate: none"></span>', 'left: 82%; top: 20%'), 'Give another runner a pink dot'],
    [shot('pages/finish/default', '.line'), 'Let the line speak alone', over(shot(race, '.line'), '<b>3.16 km of 5 km</b>', 'left: 30%; top: 0'), 'Write numbers on it: they stand below'],
  ],
  'place-block': [
    [run(from(race, '.place')), 'Your number, in ink on pink', run(from(race, '.place', { swap: { '.place__n': '1<sup>st</sup>', '.place__of': 'Amara' } })), 'Give another runner a pink block'],
    [run(from('pages/finish/default', '.place')), 'A place with its ending and the size of the field', run(from(race, '.place', { drop: ['sup', '.place__of'] })), 'A bare number: a place, a lap or a speed?'],
  ],
  stat: [
    [run(from(race, '.stat--gap')), 'Name the runner you can catch', run(from(race, '.stat--gap', { swap: { '.stat__name': 'Delta' } })), 'A word that must be explained'],
    [heart(), 'Say when a number is simulated', heart({ drop: ['.src'] }), 'Show a simulated heart rate as if it were measured'],
  ],
  countdown: [
    [run(from('pages/countdown/default', 'h1')), 'Say what to do at the console', run(from('pages/countdown/default', 'h1', { text: 'The belt starts now' })), 'Say that the belt starts: the app cannot do that'],
    [`<div class="row">${run(from('pages/countdown/default', '.count'))}${run(from('pages/countdown/default', '.keys__cancel'))}</div>`, 'Keep Cancel in sight', run(from('pages/countdown/default', '.count')), 'The number alone: no way back'],
  ],
  'start-panel': [
    [run(from('pages/home/default', '.band__ask')), 'Start the last race again with one press', page(from('dialogs/settings-height-and-weight/default', '.fields')), 'Ask for a profile before the first run'],
    [run(from('pages/home/default', '.band__sub', { drop: ['.band__link'] })), 'Say that the runners are simulated', run(from('pages/home/default', '.band__sub', { text: '10.4 km/h, seven runners online' })), 'Let them pass for people'],
  ],
  'run-panel': [
    [shot('dialogs/speed-panel/default', '.run__main'), 'Keep Pause free', over(shot(race, '.run__main'), card('<b>Speed on your console</b>'), 'left: 2%; top: 40%; width: 60%; height: 58%; display: grid'), 'Lay a panel over Pause and your place'],
    [run(from('dialogs/speed-panel/default', '.sheet__head')), 'A title of a few words, and Close with its word', run(from('dialogs/speed-panel/default', '.sheet__head', { swap: { h2: 'Here you can change the speed that your console shows and set an incline' }, drop: ['.btn span'], on: '.btn', set: { 'aria-label': 'Close' } })), 'A title that must be read twice, and a cross without its word'],
  ],
  question: [
    [ask('dialogs/source-panel/default'), 'Show how a number was worked out', ask('dialogs/source-panel/default', { swap: { p: 'This number is exact.' } }), 'Call a calculated number exact'],
    [ask('dialogs/source-panel/calories'), 'Say that it is an estimate, and what it rests on', ask('dialogs/source-panel/calories', { swap: { h2: 'Calories: measured' }, drop: ['p'] }), 'Call an estimate a measurement'],
  ],
  'field-list': [
    [run(from('dialogs/field-panel/ghost', '.fieldlist')), 'Show seconds and metres', run(from('dialogs/field-panel/ghost', '.fieldlist', { drop: ['li span:last-child'] })), 'Only the order: nobody knows who can be caught'],
    [run(from('dialogs/field-panel/default', '.fieldlist', { keep: 4 })), 'Pink for your row, and only for yours', run(from('dialogs/field-panel/default', '.fieldlist', { keep: 4, on: 'li', set: { 'data-you': 'true' } })), 'Mark the leader in pink too'],
  ],
  player: [
    [shot('pages/run/video', '.tube'), 'Keep the player uncovered', over(shot('pages/run/video', '.tube'), from('dialogs/camera-panel/default', '.shots .btn', { text: 'Skip' }), 'left: 55%; top: 40%'), 'Lay a button over it: YouTube does not allow it'],
    [run(from('pages/run/video', '.tube__bar')), 'Say that it comes from YouTube', run(from('pages/run/video', '.tube__bar', { drop: ['span:last-child'] })), 'Leave the source out'],
  ],
  'result-header': [
    [page(from('pages/results/default', '.podium__words')), 'Say what went well', page(from('pages/results/default', '.podium__words', { swap: { h1: 'Only second', p: 'You were seven seconds too slow to win.' } })), 'Judge a run'],
    [page(from('pages/results/default', '.podium__belt', { set: { style: 'position: static' } })), 'Remind the runner that the belt still moves', page(from('pages/results/default', '.podium__belt', { text: 'You can step off now', set: { style: 'position: static' } })), 'Let it sound as if the belt has stopped'],
  ],
  figures: [
    [page(`<dl>${from('pages/results/details', '.figure:has(.src)')}</dl>`), 'Show that a number is an estimate', page(`<dl>${from('pages/results/details', '.figure:has(.src)', { drop: ['.src'] })}</dl>`), 'Leave out where it comes from'],
    [page(from('pages/results/details', '.figures', { keep: 3 })), 'A few numbers, and the rest one step deeper', page(from('pages/results/details', '.figures', { copy: { '.figure:first-child': ['Time moving', 'Time standing', 'Time uphill', 'Time downhill'] } })), 'Show more than people can take in'],
  ],
  'source-label': [
    [page(from('pages/band/default', '.pulse')), 'Put it right beside the number', page(from('pages/band/default', '.pulse', { drop: ['.src', 'p'], into: { ':scope': '<p>Where this number comes from is explained under Safety and help.</p>' } })), 'Explain it on another page'],
    [from('pages/band/default', '.src'), 'One whole word', from('pages/band/default', '.src', { text: 'SIM' }), 'Shorten it: nobody knows what it means'],
  ],
  list: [
    [page(from('pages/runs/default', '.list', { keep: 2 })), 'Part the rows with a line, and make each one link', page(`<div class="stack">${card(from('pages/runs/default', '.runrow'))}${card(from('pages/runs/default', 'li:nth-child(2) .runrow'))}</div>`), 'Put every row into a card'],
    [page(from('pages/weight/history', '.list', { keep: 2 })), 'Keep the buttons in sight', page(from('pages/weight/history', '.list', { keep: 2, drop: ['.btn'] })), 'Show them only under the pointer: a finger has none'],
  ],
  'playlist-entry': [
    [entries(from('pages/music/playlist', '.track:nth-child(2)')), 'Move it with buttons', entries(from('pages/music/playlist', '.track:nth-child(2)', { swap: { '.track__acts': 'Drag to move' } })), 'Let it only be dragged: not with a keyboard, and hard while running'],
    [page(from('notifications/music-messages/removed', '.toast')), 'Remove at once, and offer Undo', page(from(form, '.dialog', { swap: { h2: 'Remove “Video 2”?', '.dialog__acts .btn--go': 'Remove' }, drop: ['.dialog__body'] })), 'Ask before removing: Undo is enough'],
  ],
  table: [
    [page(from('pages/results/details', '.table', { drop: rest })), 'Numbers at the right, so that they can be compared', page(from('pages/results/details', '.table', { drop: rest, on: 'td', all: true, set: { style: 'text-align: center' } })), 'Numbers in the middle: their digits do not line up'],
    [page(from('pages/progress/table', '.table', { drop: rest })), 'Give every chart a table with the same values', page(from('pages/results/details', '.table', { drop: rest, on: 'tbody tr', all: true, set: { class: 'table__you' } })), 'Mark more than your own row'],
  ],
  chart: [
    [page(from('pages/weight/default', '.chart')), 'Put the value at the end of the line', page(from('pages/weight/default', '.chart', { drop: ['.chart__end'] })), 'Leave the reader to guess it from the scale'],
    [page(from('pages/progress/default', '.chart')), 'One chart, one thing', page(over(from('pages/weight/default', '.chart'), '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" style="width: 100%; height: 100%"><path d="M0 34 L20 30 L40 31 L60 18 L80 14 L100 4" fill="none" stroke="var(--color-chart-run)" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>', 'left: 8%; right: 12%; top: 10%; bottom: 24%')), 'Put running and weight on one scale'],
  ],
  'connection-state': [
    [from('pages/band/default', '.state'), 'Say the state in words', from('pages/band/default', '.state', { swap: { ':scope': '<span class="state__dot state__dot--on"></span>' } }), 'Show only the dot'],
    [from('pages/band/empty', '.state'), 'Say that there is no band, without a number', page(`<div class="stack">${from('pages/band/empty', '.state')}${from('pages/band/default', '.pulse', { drop: ['.src', 'p'] })}</div>`), 'Keep showing the last heart rate after the signal is lost'],
  ],
  steps: [
    [page(from('pages/band/empty', '.steps')), 'Number what must come in this order', page(from('pages/band/empty', '.steps', { each: { 'li span': ['Water', 'A towel', 'Your shoes'] } })), 'Number things that have no order'],
    [page(from('pages/band/empty', '.steps', { drop: ['li:not(:nth-child(2))'] })), 'One short action in a step', page(from('pages/band/empty', '.steps', { drop: ['li:not(:nth-child(2))'], swap: { span: 'Wear the band, wake it, open your phone, close its app, come back here and press Connect band.' } })), 'Put a whole chapter into one step'],
  ],
  tag: [
    [from('pages/band/default', '.src'), 'Use the source label on new screens', '<span class="tag tag--sim">Simulated</span>', 'Bring the tag to a screen: no approved one has it'],
    ['<span class="tag">Measured</span>', 'One word', '<span class="tag">Measured by your band while you ran</span>', 'A sentence in a box'],
  ],
  'keyboard-key': [
    [from('pages/safety-and-help/shortcuts', 'kbd'), 'Write what stands on the key', from('pages/safety-and-help/shortcuts', 'kbd', { text: 'Press the letter P' }), 'Put a sentence into the key'],
    [page(from('pages/safety-and-help/shortcuts', '.table', { drop: ['tbody tr:nth-child(n+4)'] })), 'Keep shortcuts on the page Safety and help', run(from(race, '.keys__pause', { into: { ':scope': '<kbd>P</kbd>' } })), 'Write them on the keys of a run'],
  ],
  log: [
    [page(from('pages/safety-and-help/log', '.code')), 'Say what happened, in words a runner knows', page(from('pages/safety-and-help/log', '.code', { text: 'TypeError: undefined is not a function\n  at tick (engine.ts:214:9)' })), 'Show names of files or lines of code'],
    [page(from('pages/safety-and-help/log', '.code', { text: '07:31  Signal lost for 22 seconds, then back' })), 'Keep it on the device', page(`<div class="stack">${from('pages/safety-and-help/log', '.code', { text: '07:31  Signal lost for 22 seconds, then back' })}${words('This log was sent to us.')}</div>`), 'Send it anywhere without being asked'],
  ],
  note: [
    [page(from('pages/home/error', '.note')), 'Say that the run can go on', page(from('pages/home/error', '.note', { swap: { '.note__body': '<span class="note__title">Error 150</span>' } })), 'Show a code'],
    [page(from('pages/band/error', '.note')), 'Offer what helps', page(from('pages/band/error', '.note', { swap: { '.note__body': '<span class="note__title">Something went wrong</span><span>Please try again later.</span>' }, drop: ['.note__acts'] })), 'Leave the runner without a way on'],
  ],
  toast: [
    [page(from('notifications/music-messages/removed', '.toast')), 'Offer Undo after something was removed', page(from('notifications/music-messages/removed', '.toast', { swap: { '.toast__text': 'The band did not answer' }, drop: ['.btn:not(.btn--icon)'] })), 'Tell a problem that must be solved: take a note'],
    [page(from('notifications/music-messages/success', '.toast')), 'A few words', page(from('notifications/music-messages/success', '.toast', { swap: { '.toast__text': 'Your video was checked, found on YouTube and added to the end of your playlist, where you can move or rename it' } })), 'More than can be read before it goes'],
  ],
  dialog: [
    [page(from('dialogs/delete-data/confirm', '.dialog')), 'Say what goes, and name the buttons after it', page(from('dialogs/delete-data/confirm', '.dialog', { swap: { h2: 'Are you sure?', '.btn--go': 'No', '.btn--bad-solid': 'Yes' }, drop: ['.dialog__body'] })), 'Ask “Are you sure?” with Yes and No'],
    [page(from(wrong, '.dialog')), 'Keep what was typed when something fails', page(over(from(form, '.dialog'), from(form, '.dialog', { swap: { h2: 'That did not work' }, drop: ['.dialog__body', '.btn--go'] }), 'left: 12%; right: 4%; top: 24%')), 'Open a dialog from a dialog'],
  ],
  'empty-state': [
    [page(from('pages/progress/empty', '.empty')), 'Give the action that fills it', page(from('pages/progress/empty', '.empty', { drop: ['.row'] })), 'Leave the runner with nothing to press'],
    [page(from('pages/runs/empty', '.empty')), 'Say what will stand here', page(from('pages/runs/empty', '.empty', { swap: { h2: 'No data' }, drop: ['p', '.row'] })), '“No data”: true, and no help'],
  ],
  'error-page': [
    [page(from('pages/problems/error', '.problem')), 'Say that the data is safe, and give a way out', page(from('pages/problems/error', '.problem', { swap: { h1: 'Oops!', '.lede': 'Something went wrong.' }, drop: ['.row'] })), 'Say “Oops”, and nothing more'],
    [page(from('pages/problems/default', '.problem')), 'Say what happened in plain words', page(from('pages/problems/default', '.problem', { swap: { h1: '404', '.lede': 'Resource not found' } })), 'Show a number and words for programmers'],
  ],
  skeleton: [
    [page(`<div class="stack">${from('pages/weight/default', '.head')}<div class="bone" style="height: 120px"></div></div>`), 'Keep the title in its place', page('<div class="stack"><div class="bone" style="height: 48px"></div><div class="bone" style="height: 120px"></div></div>'), 'Turn the whole page grey'],
    [page('<div class="stack"><div class="bone" style="height: 68px"></div><div class="bone" style="height: 68px"></div></div>'), 'Shapes as high as what comes', page('<span class="spin" style="margin: 40px auto; display: block"></span>'), 'A ring in an empty page: everything jumps when it goes'],
  ],
  spinner: [
    [from('pages/band/connecting', '.btn--go'), 'With a word that says what is happening', from('pages/band/connecting', '.btn--go', { swap: { ':scope': '<span class="spin"></span>' }, set: { 'aria-label': 'Connecting' } }), 'Alone in its button'],
    [from('dialogs/delete-data/busy', '[aria-busy]'), 'In the button that was pressed', page(`<div class="stack"><span class="spin" style="margin: 24px auto; display: block"></span></div>`), 'Alone in the middle of a page'],
  ],
  'progress-bar': [
    [page(`<div class="stack">${from('dialogs/import-data/busy', '.meter')}${words('11 of 18 runs')}</div>`), 'Say in words what is being done', page(from('dialogs/import-data/busy', '.meter')), 'The bar alone: how much of what?'],
    [from('pages/band/connecting', '.btn--go'), 'Take a spinner when the share is not known', page(`<div class="stack">${from('dialogs/import-data/busy', '.meter', { on: 'span', set: { style: 'width: 97%' } })}${words('Connecting to your band')}</div>`), 'Make up a share to look busy'],
  ],
  logo: [
    [from('pages/home/default', '.bar__home'), 'Ink, and pink for you', from('pages/home/default', '.bar__home', { on: '.mark__last', set: { fill: 'var(--color-chart-weight)' } }), 'Change its colours'],
    [from('pages/problems/loading', '.mark', { set: { style: 'width: 120px; height: auto' } }), 'Keep its shape', from('pages/problems/loading', '.mark', { set: { style: 'width: 120px; height: auto; transform: scaleX(1.7); transform-origin: 0 0' } }), 'Stretch it'],
  ],
};
