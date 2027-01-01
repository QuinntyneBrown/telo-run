// What the foundation pages say. sections() gets the tokens, the mocks and the helpers of build.mjs.
import { escape, frame, frames, from } from './parts.mjs';

const p = (text) => `      <p>${text}</p>`;
const ul = (items) => `      <ul>\n${items.map((item) => `        <li>${item}</li>`).join('\n')}\n      </ul>`;
const dodont = (good, bad) =>
  `      <div class="ds-dodont"><figure class="ds-do"><figcaption>${good}</figcaption></figure><figure class="ds-dont"><figcaption>${bad}</figcaption></figure></div>`;
const swatches = (tokens) =>
  `      <div class="ds-swatches">${tokens
    .map(
      ({ name }) =>
        `<div class="ds-swatch"><div class="ds-swatch__chip" data-token="${name}" data-swatch></div><div class="ds-swatch__body"><span class="ds-swatch__name">${name}</span><span class="ds-swatch__value" data-token="${name}"></span></div></div>`,
    )
    .join('')}</div>`;
const code = (text) => `      <pre><code>${escape(text)}</code></pre>`;
const specimens = (rows) =>
  rows.map(([token, text, note]) => `      <div class="ds-specimen"><div class="ds-specimen__meta">${token}<br>${note}</div><div style="font: var(${token})">${text}</div></div>`).join('\n');

const icons = from('pages/settings/default', '.bar__nav');
const focused = from('dialogs/add-weight/default', '.dialog__acts .btn:not(.btn--go)', { set: { 'data-state': 'focus' } });
const safety = from('pages/home/empty', '.band__safety');

export const foundations = [
  {
    id: 'color',
    name: 'Colour',
    lead: 'White, near-black, neutral grey, and one pink that means you.',
    prefixes: ['--palette-', '--color-'],
    sections: ({ homes, pairs, pairList }) => [
      [
        'meaning',
        'What each colour means',
        ul([
          '<b>Pink is you</b>: your block, your line and your next move. Nothing else is pink.',
          '<b>Ink</b> is words, and the ground of what is chosen.',
          '<b>Green, amber, red and blue</b> are for notes, each with its icon and its words.',
          '<b>Rose and blue</b> are running and weight, in charts only.',
          'No beige and no cream.',
        ]),
      ],
      ['roles', 'Roles in this theme', swatches(homes.color.filter(({ name }) => /^--color-(bg|fg|accent|border|focus)/.test(name)))],
      ['notes', 'Notes', swatches(homes.color.filter(({ name }) => /^--color-(success|warning|danger|info)/.test(name)))],
      ['race', 'On the course', `${p("These stay the same by day and at night. Runners' colours are their kits, and are never used for anything else.")}\n${swatches(homes.color.filter(({ name }) => /^--color-(kit|map|scene|place|player|fixed|scroll)/.test(name)))}`],
      ['charts', 'In charts', swatches(homes.color.filter(({ name }) => name.startsWith('--color-chart')))],
      ['palette', 'Palette', `${p('Raw colours. Components never use them: they name a role.')}\n${swatches(homes.color.filter(({ name }) => name.startsWith('--palette-')))}`],
      ['contrast', 'Contrast', `${p(`All ${pairs.length} pairs that meet on a screen, measured on this page. Words need 4.5 : 1; edges, icons and charts need 3 : 1.`)}\n${pairList(pairs)}`],
      ['do-dont', "Do and don't", dodont('Name the role: <code>--color-fg-muted</code>', 'Use pink for a heading, a link or a second button')],
    ],
  },
  {
    id: 'typography',
    name: 'Typography',
    lead: 'Archivo, in two widths: normal for words, narrow for numbers.',
    prefixes: ['--font-', '--line-height-', '--letter-spacing-', '--text-'],
    sections: () => [
      [
        'scale',
        'Styles',
        specimens([
          ['--text-h1', 'You passed Mateo', 'h1: one on a page'],
          ['--text-h2', 'Before you connect', 'h2: parts, and titles of dialogs'],
          ['--text-h3', 'Distance', 'h3: rows that open'],
          ['--text-lead', 'Every race works without one.', 'First words'],
          ['--text-body', 'Wear the band and wake it.', 'Everything else'],
          ['--text-body-sm', 'Gaps are calculated.', 'Help, units, sources'],
          ['--text-label', 'Save weight', 'Buttons and names of fields'],
        ]),
      ],
      [
        'numbers',
        'Numbers',
        `${p('Numbers are large and narrow, with digits of equal width, so that they do not jump as they change.')}
      <div class="ds-specimen"><div class="ds-specimen__meta">--font-stretch-digit<br>--font-weight-number</div><div class="num" style="font-size: 4.5rem; font-weight: var(--font-weight-number); font-stretch: var(--font-stretch-digit); line-height: var(--line-height-flat)">5:21</div></div>
      <div class="ds-specimen"><div class="ds-specimen__meta">--font-stretch-number<br>--font-weight-block</div><div class="num" style="font-size: 4.5rem; font-weight: var(--font-weight-block); font-stretch: var(--font-stretch-number); line-height: var(--line-height-flat)">29:04</div></div>`,
      ],
      ['run', 'During a run', `${p('Sizes follow the height of the screen, because it is read from about a metre away. The main figures take 12.2 % of it and words 2.5 %, never less than 18 px. They are set on <code>.run</code> in <code>components.css</code>.')}\n${frames(frame('pages/run/default', 'laptop'), frame('pages/run/default', 'phone'))}`],
      ['rules', 'Rules', ul(['Nothing is smaller than 14 px, and only the menu of a phone is that small.', 'Headings are wide (112 %), and balanced over their lines.', 'Lines of text stay under 46 rem.', 'The font is in the repository, so it works offline. <a href="../assets/fonts/OFL.txt">SIL Open Font License 1.1</a>.'])],
      ['do-dont', "Do and don't", dodont('Use a style: <code>font: var(--text-h2)</code>', 'Write words in capitals, or make a paragraph bold')],
    ],
  },
  {
    id: 'spacing',
    name: 'Spacing',
    lead: 'Eight steps on a grid of 4 px.',
    prefixes: ['--space-'],
    sections: ({ homes }) => [
      ['scale', 'Scale', `      <div class="ds-scale">${homes.spacing.map(({ name }) => `<div class="ds-scale__row"><code>${name}</code><span data-token="${name}"></span><span class="ds-scale__bar" style="--size: var(${name})"></span></div>`).join('')}</div>`],
      ['use', 'Use', ul(['8 px between buttons that belong together, 12 px between others.', '16 px between lines of one part, 24 px between parts, 48 px between groups.', '72 px at the foot of a page.', 'The stack or row around the parts sets the distance. Parts have no margins of their own.'])],
      ['off', 'Off the scale', p('The approved design also has distances such as 6, 10, 14, 20 and 22 px inside some components. They are kept as they are, because the design is locked. New work uses the scale.')],
      ['do-dont', "Do and don't", dodont('Take the next step of the scale', 'Add a margin to a component to push it away')],
    ],
  },
  {
    id: 'layout',
    name: 'Layout',
    lead: 'One column, two when there is space, and a run that fills the screen.',
    prefixes: ['--layout-'],
    sections: () => [
      ['grid', 'Columns', `${p('One column up to 991 px and two from 992 px, with 48 px between them. This grid follows the width of your window.')}\n      <div class="ds-grid-demo"><span>1</span><span>2</span></div>`],
      ['page', 'Pages', `${ul(['At most 1200 px wide, or 860 px for reading.', 'A margin of 16 to 56 px.', 'The bar at the top, or at the foot below 768 px.'])}\n${frames(frame('pages/settings/you', 'phone'), frame('pages/settings/you', 'tablet'), frame('pages/settings/you', 'laptop'))}`],
      ['run', 'The run', `${ul(['Above the line is the course. Below it is everything that is yours.', 'It fills the screen and never scrolls.', 'Nothing covers a runner, except a question that ends the run.'])}\n${frames(frame('pages/run/default', 'phone'), frame('pages/run/default', 'tablet'), frame('pages/run/default', 'laptop'))}`],
      ['do-dont', "Do and don't", dodont('Let a second column start only when it helps', 'Put content into cards')],
    ],
  },
  {
    id: 'elevation',
    name: 'Elevation',
    lead: 'The page is flat. One shadow, for what floats over it.',
    prefixes: ['--shadow-', '--z-'],
    sections: () => [
      ['shadow', 'Shadow', `      <div class="ds-shadow-grid"><div style="--shadow: none">Page</div><div style="--shadow: var(--shadow-overlay)">Dialog, toast</div></div>`],
      ['levels', 'Ways to part things', ul(['A line of 1 px between rows.', 'A sunken ground for code and waiting content.', 'The shadow, for a dialog and a toast.', 'A panel over the course has no shadow: it stands on a plain ground.', 'At night the shadow can hardly be seen, and the lighter ground of a dialog parts it from the page.'])],
      ['order', 'Order', p('The tokens <code>--z-*</code> hold the order from back to front. Nothing sets another number.')],
      ['do-dont', "Do and don't", dodont('Part rows with a line', 'Give a shadow to something that lies in the page')],
    ],
  },
  {
    id: 'shape',
    name: 'Shape',
    lead: 'Small corners for small things, larger ones for dialogs. Your block has none.',
    prefixes: ['--radius-', '--border-width-'],
    sections: ({ homes }) => [
      ['corners', 'Corners', `      <div class="ds-scale">${homes.shape.filter(({ name }) => name.startsWith('--radius-')).map(({ name }) => `<div class="ds-scale__row"><code>${name}</code><span data-token="${name}"></span><span class="ds-scale__box" style="--size: var(${name})"></span></div>`).join('')}</div>`],
      ['edges', 'Edges', ul(['1 px between rows. It is only decoration.', '2 px around a control, so that it can be seen from a metre away.', '3 px for a problem, and for the focus ring.'])],
      ['do-dont', "Do and don't", dodont('Keep your block square: it grows out of the line', 'Turn buttons into pills')],
    ],
  },
  {
    id: 'motion',
    name: 'Motion',
    lead: 'The course moves. The rest answers quickly and then stands still.',
    prefixes: ['--duration-', '--ease-'],
    sections: () => [
      [
        'try',
        'Try it',
        `${[['Press: 120 ms', 'fast'], ['Rise: 220 ms', 'base']].map(([name, token]) => `<div class="ds-motion-demo" style="--demo-duration: var(--duration-${token})"><button type="button" data-motion-run>${name}</button><div class="dot"></div></div>`).join('')}`,
      ],
      ['what', 'What moves', ul(['A button changes its ground and sinks by 1 px.', 'Dialogs, panels, messages and toasts rise once.', 'The logo runs in once while the app opens.', 'A spinner turns, and a skeleton shimmers, only while you wait.'])],
      ['reduced', 'Reduced motion', p('With reduced motion, chosen on the device or in Settings, nothing in the interface moves, and the camera follows the path without sweeps. The same news comes as words.')],
      ['do-dont', "Do and don't", dodont('Move something once, to show where it came from', 'Let numbers bounce or count up')],
    ],
  },
  {
    id: 'iconography',
    name: 'Icons',
    lead: 'Lines from Lucide, always with a word. Only a few stand alone.',
    prefixes: [],
    sections: ({ icons: found }) => [
      ['icons', 'All icons', `${p(`The ${found.size} icons of the approved design, from <a href="https://lucide.dev">Lucide</a> under the ISC licence.`)}\n      <ul class="ds-icons">${[...found].map(([name, svg]) => `<li>${svg}<span>${name}</span></li>`).join('')}</ul>`],
      ['rules', 'Rules', `${ul(['They take the colour of the words beside them.', 'They are hidden from screen readers, and the button has the name.', 'Alone only for Close, Play, Up, Down, Rename, Remove, Music, More and Camera.', '22 to 26 px on pages, and growing with the screen during a run.'])}\n      <div class="ds-example"><div class="ds-example__canvas"><div class="telo">${icons}</div></div><div class="ds-example__caption"><span>An icon and a word</span></div></div>`],
      ['do-dont', "Do and don't", dodont('Use the same icon for the same thing everywhere', 'Use an emoji, or an icon from another set')],
    ],
    noTokens: 'Icons have no tokens of their own. Their sizes are in the components.',
  },
  {
    id: 'theming',
    name: 'Themes',
    lead: 'Day and night. The device decides until you choose.',
    prefixes: [],
    sections: () => [
      ['how', 'How it works', `${ul(['Only the meaning of a colour changes. Components name a role and need nothing for night.', 'Without a choice the device decides. A choice sets <code>data-theme</code> on the page.', 'A part of a page can have its own theme: this page shows both side by side.', 'The course keeps its own light.'])}\n${code('<html data-theme="dark">')}`],
      ['both', 'Side by side', `      <div class="ds-themes">${['light', 'dark'].map((theme) => `<div data-theme="${theme}">${frames(frame('pages/home/default', 'laptop').replace('--span: 5', '--span: 12'), frame('pages/settings/you', 'laptop').replace('--span: 5', '--span: 12'))}</div>`).join('')}</div>`],
      ['contrast', 'High contrast', p('With the high contrast colours of the device, edges and the focus ring take those colours, and what is chosen gets an outline.')],
      ['open', 'Open point', p('The browser draws the calendar button of a date field in its day colours at night too. The approved design has it so. It is hard to see there. Changing it needs the approval of the owner, because the design is locked.')],
      ['do-dont', "Do and don't", dodont('Check every new screen by day and at night', 'Write a colour for night into a component')],
    ],
    noTokens: 'The colours of both themes are on the page <a href="color.html#tokens">Colour</a>.',
  },
  {
    id: 'responsive',
    name: 'Screens',
    lead: 'From a phone of 320 px to a TV, upright and sideways.',
    prefixes: [],
    sections: ({ table }) => [
      [
        'sizes',
        'Where it changes',
        table(
          ['Width', 'What changes'],
          [
            ['Below 360 px', 'Smaller figures during a run'],
            ['Below 576 px', 'Dialogs rise from the foot, buttons stand under each other, tables drop a column'],
            ['Below 768 px', 'The menu is at the foot. The run is in one column, with keys of 56 px'],
            ['From 992 px', 'Two columns'],
            ['From 1920 px', 'A TV: everything larger, with 5 % free at the edges'],
            ['Low and wide, up to 480 px high', 'A phone held sideways: everything below the line in three short rows'],
            ['Upright from 768 px', 'A tablet in front of you: your block above the figures'],
          ].map(([a, b]) => `<th scope="row">${a}</th><td>${b}</td>`),
        ),
      ],
      ['run', 'The same moment on five screens', frames(frame('pages/run/default', 'phone'), frame('pages/run/default', 'tablet'), frame('pages/run/default', 'laptop'), frame('pages/run/default', 'sideways'), frame('pages/run/default', 'tv'))],
      ['rules', 'Rules', ul(['A page never scrolls sideways.', 'Nothing disappears on a small screen without another way to it.', 'Text can be made twice as large without losing anything.'])],
      ['do-dont', "Do and don't", dodont('Try every screen at 360, 768 and 1280 px', 'Hide a control because there is little space')],
    ],
    noTokens: 'The widths are tokens of <a href="layout.html#tokens">Layout</a>. CSS cannot read them inside <code>@media</code>, so <code>components.css</code> repeats the numbers.',
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    lead: 'Everyone can race: by touch, by keyboard, by ear, and while moving.',
    prefixes: ['--target-', '--focus-ring-', '--control-height-'],
    sections: ({ pairs }) => [
      [
        'rules',
        'Rules',
        ul([
          '<b>Touch</b>: 44 px at least, and 64 px during a run (56 px on a phone).',
          '<b>Keyboard</b>: everything works with Tab, Enter, Space and the arrows. Esc closes what is open. Letters can be turned off.',
          '<b>Focus</b>: a ring of 3 px that stands 3 px off. It is never covered, and after closing it goes back to where you were.',
          `<b>Contrast</b>: all ${pairs.length} pairs pass WCAG 2.2 AA by day and at night.`,
          '<b>Colour never speaks alone</b>: a word, an icon or a shape says the same.',
          '<b>News is read out</b>: <code>role="status"</code>, and <code>role="alert"</code> only when something must be done.',
          '<b>Movement</b> stops with reduced motion.',
        ]),
      ],
      ['focus', 'The focus ring', `${p('Press Tab on this page to see it. It is ink by day and white at night, with a gap in the colour of the page.')}\n      <div class="ds-themes"><div data-theme="light"><div class="telo">${focused}</div></div><div data-theme="dark"><div class="telo">${focused}</div></div></div>`],
      ['safety', 'Safety', `${p('The words about the treadmill are never shortened, hidden or said only with an icon.')}\n      <div class="ds-example"><div class="ds-example__canvas"><div class="telo">${safety}</div></div><div class="ds-example__caption"><span>On the start page, before a first run</span></div></div>`],
      ['checks', 'How it is checked', `${ul(['axe finds nothing on any mock by day at 1280 px and at night at 360 px, or on any page of this system in both themes at both sizes.', 'The keyboard, the focus, dialogs and messages are tested in a browser.'])}\n${p('Not checked yet: a screen reader, a person who runs, and a real tablet or TV.')}`],
      ['do-dont', "Do and don't", dodont('Say where the focus goes when something closes', 'Take the ring away')],
    ],
  },
  {
    id: 'content',
    name: 'Words',
    lead: 'Short, plain and honest. You read them while running.',
    prefixes: [],
    sections: ({ table }) => [
      ['voice', 'How we write', ul(['Talk to the runner: “you” and “your”.', 'One fact in a sentence. Leave out what the screen already shows.', 'Sentence case, without full stops on buttons and titles.', 'No jokes when something went wrong, and no “Oops”.'])],
      [
        'honest',
        'Honest numbers',
        table(
          ['Say', 'When'],
          [
            ['measured', 'The app or the band measured it'],
            ['entered', 'The runner typed it, such as the stride'],
            ['calculated', 'It follows from other numbers, such as gaps and splits'],
            ['estimated', 'It rests on a formula, such as calories, and distance and pace from steps'],
            ['simulated', 'It was made up, such as the runners or the simulated band'],
          ].map(([a, b]) => `<th scope="row">${a}</th><td>${b}</td>`),
        ),
      ],
      ['belt', 'The treadmill', ul(['The app is not connected to the treadmill. No screen sets, reads or reports anything of it.', 'Only Home before a first run, and Safety and help, name it: to say just that, and to clip on its safety key.'])],
      [
        'names',
        'One word for one thing',
        table(
          ['Write', 'Not'],
          [
            ['Run, race', 'Workout, session'],
            ['Band', 'Wearable, device'],
            ['Your steps move you', 'Speed on your console'],
            ['Place', 'Rank, position'],
            ['Past run', 'Ghost'],
          ].map(([a, b]) => `<th scope="row">${a}</th><td>${b}</td>`),
        ),
      ],
      ['numbers', 'Numbers', ul(['10.4 km/h, 5:21 /km, 29:04, 78.4 kg: a space before the unit.', 'Digits for everything that is measured, words for a few things: “seven simulated runners”.', 'Miles, pounds and feet when the runner chose them.'])],
      ['do-dont', "Do and don't", dodont('“The band did not answer. It may be out of reach, asleep or still connected to your phone.”', '“Connection error”')],
    ],
    noTokens: 'Words have no tokens.',
  },
];
