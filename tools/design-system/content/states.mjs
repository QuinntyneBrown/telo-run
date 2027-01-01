// The states of every component: examples, and the reason where a state has no look of its own.
// The README lists what stands here, so it cannot name a state that no page shows.
import { frame, frames, from, run, state } from './parts.mjs';

/** The four looks that the pointer and the keyboard bring, as cells of a row. */
const four = ['Rest', 'Pointer', 'Pressed', 'Focus'];
const looks = ['', 'hover', 'active', 'focus'];
/** A part of a mock in those looks. on: the button inside that changes, when its surroundings set how it looks. */
const look = (mock, selector, { on, keep, around = (html) => html } = {}) =>
  looks.map((name) => around(from(mock, selector, name ? { keep, on, set: { 'data-state': name } } : { keep })));
const off = (mock, selector) => from(mock, selector, { set: { disabled: '' } });
const optionOff = (selector) => from('pages/race-setup/distance', selector, { on: 'input', set: { disabled: '' } });
const inRun = { around: run };

const plain = 'Looks as at rest. The approved design gives it no look of its own.';
const shown = 'Never off. What cannot be used is not shown.';
const go = ['pages/home/default', '.btn--go'];
const band = 'pages/run/default';

export const states = {
  button: {
    matrices: [
      {
        columns: [...four, 'Off', 'Busy'],
        rows: [
          ['Next move', ...look(...go), from('pages/race-setup/no-speed', '.btn[disabled]'), from('pages/band/connecting', '.btn--go')],
          ['Default', ...look('dialogs/add-weight/default', '.dialog__acts .btn:not(.btn--go)'), from('pages/music/full', '.btn[disabled]'), from('dialogs/delete-data/busy', '[aria-busy]')],
          ['Quiet', ...look('pages/home/empty', '.btn--quiet'), off('pages/home/empty', '.btn--quiet'), ''],
          ['Problem', ...look('pages/settings/data', '.btn--bad'), from('pages/settings/during-run', '.btn--bad'), ''],
          ['Delete', ...look('dialogs/delete-data/confirm', '.btn--bad-solid'), off('dialogs/delete-data/confirm', '.btn--bad-solid'), ''],
          ['Icon', ...look('pages/music/playlist', '.track .btn'), from('pages/music/playlist', '.btn[disabled]'), ''],
        ],
      },
      {
        columns: [...four, 'Off', 'Chosen'],
        rows: [
          [
            'During a run',
            ...look('dialogs/camera-panel/default', '.shots .btn[aria-pressed="false"]', inRun),
            run(off('dialogs/camera-panel/default', '.shots .btn[aria-pressed="false"]')),
            run(from('dialogs/camera-panel/default', '.btn[aria-pressed="true"]')),
          ],
        ],
      },
    ],
    notes: [
      'Pressed: it sinks by 1 px.',
      'Off: a dashed edge and quiet words, with the reason beside it. Quiet, Delete and the cameras are never off on a screen. They would look like this.',
      'Busy: the word says what is happening, and a second press does nothing. Only the next move and the last step of deleting can be busy.',
      'Chosen: dark with a pink foot. Only during a run.',
    ],
  },
  'start-choice': {
    matrices: [{ columns: four, rows: [['Pace', ...look('pages/home/empty', '.starts', { keep: 1, on: '.btn', around: run })]] }],
    absent: { off: 'Never off. Without a speed there is nothing else to press.' },
  },
  link: {
    matrices: [{ columns: ['Rest', 'Focus'], rows: [['Link', from('dialogs/youtube-consent/default', '.links', { keep: 1 }), from('dialogs/youtube-consent/default', '.links', { keep: 1, on: 'a', set: { 'data-state': 'focus' } })]] }],
    absent: { 'pointer, pressed': plain, visited: 'Keeps its colour. A page that was read is not worth telling apart here.', off: 'Never off. A page that cannot be opened has no link.' },
  },
  disclosure: {
    matrices: [
      {
        wide: true,
        columns: ['Rest', 'Open', 'Focus'],
        rows: [
          ['With a second line', from('pages/race-setup/default', '.deeper'), from('pages/race-setup/distance', '.deeper'), from('pages/race-setup/default', '.deeper', { on: '.deeper__btn', set: { 'data-state': 'focus' } })],
          ['Without', from('pages/band/default', '.deeper'), from('pages/band/default', '.deeper:has([aria-expanded="true"])'), from('pages/band/default', '.deeper', { on: '.deeper__btn', set: { 'data-state': 'focus' } })],
        ],
      },
    ],
    notes: ['At rest it is closed. On a page with several rows, the mocks show one open at a time.'],
    absent: { 'pointer, pressed': plain, off: 'Never off. What is behind it can always be read.' },
  },
  'text-field': {
    matrices: [
      {
        wide: true,
        columns: ['Rest', 'Empty', 'Focus', 'Problem'],
        rows: [
          [
            'Number',
            from('dialogs/add-weight/default', '.field'),
            from('dialogs/add-weight/default', '.field', { on: 'input', set: { value: '' } }),
            from('dialogs/add-weight/default', '.field', { on: '.field__box', set: { 'data-state': 'focus' } }),
            from('dialogs/add-weight/invalid', '.field--bad'),
          ],
          [
            'Date',
            from('dialogs/add-weight/default', '.field:nth-child(2)'),
            '',
            from('dialogs/add-weight/default', '.field:nth-child(2)', { on: '.field__box', set: { 'data-state': 'focus' } }),
            from('dialogs/add-weight/future', '.field--bad'),
          ],
          [
            'Text',
            from('dialogs/rename-entry/default', '.dialog .field'),
            from('pages/music/playlist', '.fields .field:nth-child(2)'),
            from('dialogs/rename-entry/default', '.dialog .field', { on: '.field__box', set: { 'data-state': 'focus' } }),
            from('pages/music/invalid', '.field--bad'),
          ],
        ],
      },
    ],
    notes: ['The ring goes around the whole box, with the unit.', 'A date is never empty: it starts with today.'],
    absent: { 'pointer, pressed': plain, off: 'Never off. A field that is not needed is not shown.' },
  },
  'choice-group': {
    matrices: [
      {
        columns: ['Rest', 'Chosen', 'Focus', 'Off'],
        rows: [
['With a second line', from('pages/race-setup/distance', '.pick__opt'), from('pages/settings/you', '.pick__opt:has(input:checked)'), state('pages/race-setup/distance', '.pick__opt', 'focus'), optionOff('.pick__opt')],
          ['Words only', from('pages/race-setup/distance', '.pick__opt:nth-of-type(2)'), from('pages/race-setup/distance', '.pick__opt:has(input:checked)'), state('pages/race-setup/distance', '.pick__opt:nth-of-type(2)', 'focus'), optionOff('.pick__opt:nth-of-type(2)')],
        ],
      },
    ],
    notes: ['An option that is off has a dashed edge, and a line near it says why.'],
    absent: { 'pointer, pressed': plain },
  },
  checkbox: {
    matrices: [
      {
        wide: true,
        columns: ['Rest', 'Ticked', 'Focus', 'Off'],
        rows: [
          [
            'Past run',
            from('pages/race-setup/free-ghosts', '.check:not(:has(input:checked)):not([data-off="true"])'),
            from('pages/race-setup/ghost-chosen', '.check:has(input:checked)'),
            from('pages/race-setup/ghost-chosen', '.check', { on: 'input', set: { 'data-state': 'focus' } }),
            from('pages/race-setup/ghost-chosen', '.check[data-off="true"]'),
          ],
        ],
      },
    ],
    absent: { 'pointer, pressed': plain },
  },
  switch: {
    matrices: [{ wide: true, columns: ['Rest', 'Switched off', 'Focus'], rows: [['Setting', from('pages/settings/you', '.toggle'), from('pages/settings/app', '.toggle[aria-checked="false"]'), state('pages/settings/you', '.toggle', 'focus')]] }],
    notes: ['At rest it is on here.'],
    absent: { 'pointer, pressed': plain, off: 'It can always be used. Off is the word in it, and not a switch that is out of use.' },
  },
  'speed-control': {
    matrices: [
      {
        columns: four,
        rows: [
          ['Step', ...look(band, '.keys__step', inRun)],
          ['Speed', ...look(band, '.keys__speed', inRun)],
          ['Pause', ...look(band, '.keys__pause', inRun)],
          ['Resume', ...look('pages/run/paused', '.keys__pause', inRun)],
          ['Whole speed', ...look('dialogs/speed-panel/default', '.pad .btn', inRun)],
        ],
      },
      { wide: true, columns: ['Rest', 'No speed'], rows: [['Race page', from('pages/race-setup/distance', '.speed'), from('pages/race-setup/no-speed', '.speed')]] },
    ],
    frames: frames(frame(band, 'tablet', 'Running'), frame('pages/run/paused', 'tablet', 'Paused'), frame('dialogs/speed-panel/default', 'tablet', 'Chosen')),
    notes: ['Chosen: a whole speed that is set is dark with a pink foot.'],
    absent: { off: 'Never off. The runner must be able to correct the speed at any moment.' },
  },
  'app-bar': {
    matrices: [
      {
        columns: ['Rest', 'Current page', 'Pointer', 'Focus'],
        rows: [
          ['Place', from('pages/settings/default', '.bar__link'), from('pages/settings/default', '.bar__link[aria-current]'), state('pages/settings/default', '.bar__link', 'hover'), state('pages/settings/default', '.bar__link', 'focus')],
          ['Logo', from('pages/settings/default', '.bar__home'), '', '', state('pages/settings/default', '.bar__home', 'focus')],
        ],
      },
    ],
    absent: { pressed: plain, off: 'Never off. All five places are open at any time.' },
  },
  'sub-navigation': {
    matrices: [
      {
        columns: ['Rest', 'Current page', 'Focus'],
        rows: [
          [
            'Page',
            from('pages/weight/default', '.subnav', { drop: ['a[aria-current]'], keep: 1 }),
            from('pages/weight/default', '.subnav', { drop: ['a:not([aria-current])'] }),
            from('pages/weight/default', '.subnav', { drop: ['a[aria-current]'], keep: 1, on: 'a', set: { 'data-state': 'focus' } }),
          ],
        ],
      },
    ],
    absent: { 'pointer, pressed': plain, off: 'Never off. A page without anything in it opens with an empty state.' },
  },
  'skip-link': {
    matrices: [{ columns: ['Focus'], rows: [['Link', from('pages/home/default', '.skip-link', { set: { style: 'position: static; clip-path: none', 'data-state': 'focus' } })]] }],
    absent: { rest: 'Out of sight until it has the focus. Screen readers find it all the same.', 'pointer, pressed': 'It is made for the keyboard, and looks as it does with the focus.', off: 'Never off. Every page has content to jump to.' },
  },
  'page-layout': { na: 'A layout has no states. Those of a page are on the patterns pages.' },
  'race-setup': {
    frames: frames(frame('pages/race-setup/default', 'tablet', 'Closed'), frame('pages/race-setup/distance', 'tablet', 'Distance open'), frame('pages/race-setup/runners', 'tablet', 'Runners open'), frame('pages/race-setup/no-speed', 'tablet', 'No speed')),
    notes: ['No speed: Start is off, and the reason stands under the speed.', 'Until the picture arrives, its place is grey.'],
  },
  'run-frame': {
    frames: frames(frame('pages/home/default', 'laptop', 'Before'), frame('pages/countdown/default', 'laptop', 'Countdown'), frame(band, 'laptop', 'Race'), frame('pages/run/paused', 'laptop', 'Paused'), frame('pages/finish/default', 'laptop', 'Finish')),
    notes: ['Paused: the course waits in grey, and Resume is pink.'],
    absent: { 'rest, pointer, pressed, focus, off': 'The frame itself is not pressed. Its parts are: see <a href="speed-control.html#states">Speed control</a>, <a href="place-block.html#states">Your block</a> and <a href="stat.html#states">Run figure</a>.' },
  },
  'course-scene': {
    matrices: [{ columns: four, rows: [['Camera', ...look(band, '.run__view', inRun)]] }],
    frames: frames(frame(band, 'laptop', 'Automatic camera'), frame('pages/run/held-side', 'laptop', 'Held camera'), frame('pages/run/ghost', 'laptop', 'Past run'), frame('pages/run/paused', 'laptop', 'Paused'), frame('pages/run/error', 'laptop', 'Simple map')),
    absent: { off: 'Never off. With the simple map it brings the course back.' },
  },
  'run-message': {
    matrices: [{ columns: four, rows: [['Its button', ...look('notifications/run-messages/info', '.run__say .btn', inRun)]] }],
    frames: frames(frame('notifications/run-messages/info', 'laptop', 'With a button'), frame('pages/finish/default', 'laptop', 'At the finish')),
    absent: { off: 'Never off. A message without anything to do has no button.' },
  },
  'course-line': { frames: frames(frame('pages/home/default', 'laptop', 'At the start'), frame(band, 'laptop', 'On the way'), frame('pages/finish/default', 'laptop', 'Run to the end')) },
  'place-block': {
    matrices: [
      {
        columns: ['Rest', 'Focus'],
        rows: [
          ['Place', run(from(band, '.place')), run(state(band, '.place', 'focus'))],
          ['Distance', run(from('pages/run/free', '.place')), run(state('pages/run/free', '.place', 'focus'))],
        ],
      },
    ],
    absent: { 'pointer, pressed': plain, off: 'Never off. Where the number comes from can always be asked.' },
  },
  stat: {
    matrices: [
      {
        columns: ['Rest', 'Close', 'No value', 'Focus'],
        rows: [
          ['Gap', run(from(band, '.stat--gap')), run(from('pages/run/final-stretch', '.stat--gap')), '', run(state(band, '.stat--gap', 'focus'))],
          ['Main figure', run(from(band, '.nums .stat')), '', run(from('pages/run/first-8', '.nums .stat:last-child')), run(state(band, '.nums .stat', 'focus'))],
        ],
      },
    ],
    notes: ['Close: the next runner is less than a second away.', 'No value: a dash and the reason. It never keeps an old number.'],
    absent: { 'pointer, pressed': plain, off: 'Never off. Also a figure without a value says why when you press it.' },
  },
  countdown: {
    matrices: [{ columns: four, rows: [['Cancel', ...look('pages/countdown/default', '.keys__cancel', inRun)]] }],
    frames: frames(frame('pages/countdown/default', 'laptop', 'Before a run'), frame('pages/countdown/resuming', 'laptop', 'After a pause')),
    absent: { off: 'Never off. Starting can be cancelled until the last second.' },
  },
  'start-panel': {
    matrices: [
      {
        columns: four,
        rows: [
          ['Start', ...look('pages/home/default', '.band .btn--go', inRun)],
          ['Change', ...look('pages/home/default', '.band .btn--quiet', inRun)],
        ],
      },
    ],
    frames: frames(frame('pages/home/empty', 'laptop', 'First run'), frame('pages/home/default', 'laptop', 'Ready'), frame('pages/home/change', 'laptop', 'Change open'), frame('pages/home/error', 'laptop', 'No course')),
    absent: { off: 'Never off. A run can start without the course, the band or music.' },
  },
  'run-panel': {
    matrices: [{ columns: four, rows: [['Close', ...look('dialogs/speed-panel/default', '.sheet__head .btn', inRun)]] }],
    frames: frames(frame('dialogs/speed-panel/default', 'laptop', 'Speed'), frame('dialogs/field-panel/default', 'laptop', 'The whole field'), frame('dialogs/more-panel/default', 'laptop', 'More'), frame('dialogs/camera-panel/default', 'laptop', 'Camera strip')),
    notes: ['More scrolls: a shade at its foot says so.'],
    absent: { off: 'Never off. A panel can always be closed.' },
  },
  question: {
    matrices: [{ columns: four, rows: [['Close', ...look('dialogs/source-panel/default', '.ask .btn', inRun)]] }],
    frames: frames(frame('dialogs/source-panel/default', 'laptop', 'Over the course'), frame('dialogs/source-panel/calories', 'laptop', 'Inside a panel'), frame('dialogs/source-panel/video', 'laptop', 'Under the player')),
    absent: { off: 'Never off. The answer can always be closed.' },
  },
  'field-list': { frames: frames(frame('dialogs/field-panel/default', 'laptop', 'Simulated runners'), frame('dialogs/field-panel/ghost', 'laptop', 'With a past run')) },
  player: {
    matrices: [{ columns: four, rows: [['Its button on the page', ...look('pages/music/default', '.nowplay .btn')]] }],
    frames: frames(frame('pages/run/video', 'laptop', 'In a run'), frame('pages/music/default', 'laptop', 'Playing'), frame('pages/music/playlist', 'laptop', 'Stopped'), frame('pages/music/first-time', 'laptop', 'Before you agree'), frame('dialogs/music-panel/failed', 'laptop', 'Unavailable')),
    absent: { off: 'Never off. When a video does not play, the next one is offered.' },
  },
  'result-header': {
    matrices: [
      {
        columns: four,
        rows: [
          ['Race again', ...look('pages/results/default', '.podium__acts .btn--go')],
          ['At the finish', ...look('pages/finish/default', '.keys__group .btn', inRun)],
        ],
      },
    ],
    frames: frames(frame('pages/finish/default', 'laptop', 'At the finish'), frame('pages/results/default', 'laptop', 'On the result page'), frame('pages/results/from-history', 'laptop', 'An earlier run')),
    absent: { off: 'Never off. Every run can be run again.' },
  },
  figures: { na: 'A figure has no states. A number that is missing is left out, or is a dash with the reason.' },
  'source-label': {
    matrices: [{ columns: ['Rest', 'Focus'], rows: [['Label', from('pages/band/default', '.src'), ''], ['Button', from('pages/results/from-history', 'button.src'), state('pages/results/from-history', 'button.src', 'focus')]] }],
    notes: ['As a button it has a dotted line under it and opens the source.'],
    absent: { 'pointer, pressed': plain, off: 'Never off. Where there is no more to say, it is a label.' },
  },
  list: {
    matrices: [
      { wide: true, columns: ['Rest', 'Focus'], rows: [['Run', from('pages/runs/default', '.runrow'), state('pages/runs/default', '.runrow', 'focus')]] },
      { columns: four, rows: [['Button in a row', ...look('pages/weight/history', '.item .btn')]] },
    ],
    notes: ['A row that opens a page looks as at rest under the pointer and while pressed.', 'While it loads, take a <a href="skeleton.html">skeleton</a>; without rows, an <a href="empty-state.html">empty state</a>.'],
    absent: { off: 'Never off. A row that cannot be opened is not a link.' },
  },
  'playlist-entry': {
    matrices: [
      {
        columns: [...four, 'Off'],
        rows: [
          ['Play', ...look('pages/music/playlist', '.track .btn'), ''],
          ['Move', ...look('pages/music/playlist', '.track__acts .btn:not([disabled])'), from('pages/music/playlist', '.track .btn[disabled]')],
        ],
      },
    ],
    frames: frames(frame('pages/music/playlist', 'laptop', 'Playlist')),
    notes: ['A button that cannot work here is off and stays in its place.'],
  },
  table: { na: 'A table has no states. It cannot be sorted or chosen from.' },
  chart: {
    matrices: [
      {
        wide: true,
        columns: ['Rest', 'Focus'],
        rows: [['Weight', from('pages/weight/default', '.chart'), from('pages/weight/default', '.chart', { on: '.chart__hit:nth-of-type(6)', set: { 'data-state': 'focus' } })]],
      },
    ],
    frames: frames(frame('pages/progress/default', 'laptop', 'Running'), frame('pages/weight/default', 'laptop', 'Weight'), frame('pages/progress/table', 'laptop', 'With its table')),
    notes: ['With the focus a point shows its value in a tip above it. Try it with the Tab key in <a href="../../mocks/pages/weight/default.html">the mock</a>.'],
    absent: { pointer: 'A point under the pointer shows the same tip as with the focus.', pressed: 'A finger on a point shows the same tip as the focus.', off: 'Never off. Without values there is an empty state instead.' },
  },
  'connection-state': {
    matrices: [{ columns: ['Not connected', 'Connecting', 'Connected', 'Simulated'], rows: [['Band', from('pages/band/empty', '.state'), from('pages/band/connecting', '.state'), from('pages/band/connected', '.state'), from('pages/band/default', '.state')]] }],
    frames: frames(frame('pages/band/empty', 'tablet', 'Not connected'), frame('pages/band/default', 'tablet', 'Simulated'), frame('pages/band/error', 'tablet', 'No answer')),
  },
  steps: { na: 'Steps are text and have no states.' },
  tag: { na: 'A tag is a word and has no states.' },
  'keyboard-key': { na: 'It is a picture of a key in text, and has no states.' },
  log: {
    matrices: [{ wide: true, columns: ['Rest', 'Focus'], rows: [['Log', from('pages/safety-and-help/log', '.code'), state('pages/safety-and-help/log', '.code', 'focus')]] }],
    notes: ['It takes the focus so that the arrow keys can scroll it.'],
    absent: { 'pointer, pressed': 'It is read and not pressed.', off: 'Never off. Without entries it says so in words.' },
  },
  note: {
    matrices: [
      {
        columns: four,
        rows: [
          ['Warning', ...look('pages/home/error', '.note__acts', { on: '.btn' })],
          ['Problem', ...look('pages/band/error', '.note__acts', { on: '.btn' })],
        ],
      },
    ],
    notes: ['The note itself does not change. It cannot be closed: it goes when its reason goes.'],
    absent: { off: 'Never off. A button that could not help is left out.' },
  },
  toast: {
    matrices: [
      {
        wide: true,
        columns: four,
        rows: [
          ['Action', ...look('notifications/music-messages/removed', '.toast', { on: '.btn' })],
          ['Close', ...look('notifications/music-messages/removed', '.toast', { on: '.btn--icon' })],
        ],
      },
    ],
    frames: frames(frame('notifications/music-messages/success', 'laptop', 'On the page')),
    notes: ['Its buttons keep the ground of the toast under the pointer, and their ring is pink.'],
    absent: { off: 'Never off. An action that is no longer possible goes with its toast.' },
  },
  dialog: {
    matrices: [
      {
        columns: [...four, 'Busy'],
        rows: [
          ['Close', ...look('dialogs/add-weight/default', '.dialog__head .btn'), ''],
          ['Next move', ...look('dialogs/add-weight/default', '.dialog__acts .btn--go'), from('dialogs/settings-height-and-weight/busy', '[aria-busy]')],
        ],
      },
    ],
    frames: frames(frame('dialogs/add-weight/default', 'tablet', 'Form'), frame('dialogs/add-weight/invalid', 'tablet', 'Problem'), frame('dialogs/delete-data/confirm', 'tablet', 'Last question'), frame('dialogs/delete-data/busy', 'tablet', 'Busy')),
    absent: { off: 'The button that saves is never off. When something is missing, a press says what.' },
  },
  'empty-state': {
    matrices: [
      {
        columns: four,
        rows: [
          ['First action', ...look('pages/progress/empty', '.empty .btn--go')],
          ['Second action', ...look('pages/progress/empty', '.empty .btn:not(.btn--go)')],
        ],
      },
    ],
    notes: ['It is a state of a page itself.'],
    absent: { off: 'Never off. It offers only what can be done now.' },
  },
  'error-page': {
    matrices: [{ columns: four, rows: [['Way out', ...look('pages/problems/error', '.problem .btn--go')]] }],
    frames: frames(frame('pages/problems/default', 'tablet', 'Wrong address'), frame('pages/problems/error', 'tablet', 'Broken'), frame('pages/problems/loading', 'tablet', 'Opening')),
    absent: { off: 'Never off. There is always a way back to Run.' },
  },
  skeleton: { frames: frames(frame('pages/weight/loading', 'tablet', 'Loading'), frame('pages/weight/default', 'tablet', 'Loaded')) },
  spinner: { matrices: [{ columns: ['Working'], rows: [['Next move', from('pages/band/connecting', '.btn--go')], ['Default', from('dialogs/delete-data/busy', '[aria-busy]')]] }] },
  'progress-bar': { frames: frames(frame('dialogs/import-data/busy', 'tablet', 'Share known'), frame('pages/problems/loading', 'tablet', 'Opening')) },
  logo: {
    frames: frames(frame('pages/home/default', 'tablet', 'Still'), frame('pages/problems/loading', 'tablet', 'Opening')),
    notes: ['It runs in once while the app opens, in 520 ms.'],
  },
};
