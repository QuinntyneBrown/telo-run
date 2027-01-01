// Writes the pages of docs/design-system/ from the content beside this file, the tokens, the components' styles and the mocks.
//
//   node tools/design-system/build.mjs           writes the pages and the tables of the README
//   node tools/design-system/build.mjs --check   fails when a written page is out of date
//
// Every example is cut out of a mock while building, so a page cannot show something that the approved design does not have.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { components } from './content/components.mjs';
import { classNotes } from './content/classes.mjs';
import { foundations } from './content/foundations.mjs';
import { patterns } from './content/patterns.mjs';
import { escape, requests, shots } from './content/parts.mjs';
import { colourTokens, rulesFor, readRules, readTokens } from './styles.mjs';

const docs = new URL('../../docs/', import.meta.url);
const system = new URL('design-system/', docs);
const read = (path, base = docs) => readFile(new URL(path, base), 'utf8');

const manifest = JSON.parse(await read('mocks/manifest.json'));
const folders = { page: 'pages', dialog: 'dialogs', notification: 'notifications' };
const mocks = new Map(
  await Promise.all(
    manifest.screens.flatMap((screen) =>
      screen.states.map(async (state) => {
        const path = `${folders[screen.kind]}/${screen.id}/${state}`;
        return [path, { screen, state, html: await read(`mocks/${path}.html`) }];
      }),
    ),
  ),
);
for (const mock of mocks.values())
  mock.classes = new Set([...mock.html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));

// The markup of the design uses short names. The examples show the tokens they stand for.
const shortNames = Object.fromEntries(
  [...(await read('mocks/assets/tokens.css')).matchAll(/^ {2}--([\w-]+): var\(--([\w-]+)\);/gm)].map((m) => [m[1], m[2]]),
);
const fullNames = (text) => text.replace(/var\(--([\w-]+)/g, (all, name) => (shortNames[name] ? `var(--${shortNames[name]}` : all));

// Lucide's icons as they stand in the mocks, by name.
const icons = new Map(
  [...mocks.values()]
    .flatMap((mock) => [...mock.html.matchAll(/<svg\b[^>]*class="lucide lucide-([a-z\d-]+)[^>]*>[\s\S]*?<\/svg\s*>/g)])
    .map((match) => [match[1], match[0].replace(/\s+/g, ' ')])
    .sort(([a], [b]) => (a < b ? -1 : 1)),
);

const tokens = readTokens(await read('tokens/tokens.css', system));
const rules = readRules(await read('assets/components.css', system));
const pairs = JSON.parse(await read('tokens/contrast-pairs.json', system)).pairs;

// Examples ------------------------------------------------------------------------------------------------------------
/** Runs in the browser: cuts one part out of a mock, for the page and as tidy code. */
function cut({ html, selector, number, edit }) {
  const part = new DOMParser().parseFromString(html, 'text/html').querySelector(selector);
  if (!part) return null;
  const all = (root) => [root, ...root.querySelectorAll('*')];
  const drop = ['data-go', 'data-escape', 'autofocus', 'data-chart', 'data-still-class', 'data-still-label'];
  for (const element of all(part)) for (const name of drop) element.removeAttribute(name);
  if (edit?.text) part.textContent = edit.text;
  for (const [name, value] of Object.entries(edit?.set ?? {}))
    (edit.on ? part.querySelector(edit.on) : part).setAttribute(name, value);
  if (edit?.keep) [...part.children].slice(edit.keep).forEach((child) => child.remove());

  const inline = new Set(['A', 'B', 'SMALL', 'SPAN', 'STRONG', 'SUP', 'SVG', 'I', 'INPUT', 'KBD', 'CODE']);
  const attributes = (element) =>
    [...element.attributes]
      .filter(({ name, value }) => !(name === 'style' && value.length > 90))
      .map(({ name, value }) => (value === '' ? ` ${name}` : ` ${name}="${value.replace(/\s+/g, ' ').trim()}"`))
      .join('');
  const code = (node, depth) => {
    const pad = '  '.repeat(depth);
    if (node.nodeType === 3) {
      const text = node.textContent.replace(/\s+/g, ' ').trim();
      return text ? `${pad}${text}` : '';
    }
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'svg') {
      const name = node.getAttribute('class');
      return `${pad}<svg${name ? ` class="${name}"` : ''}${node.getAttribute('aria-hidden') ? ' aria-hidden="true"' : ''}>…</svg>`;
    }
    const open = `<${tag}${attributes(node)}>`;
    if (tag === 'input') return pad + open;
    const children = [...node.childNodes].map((child) => code(child, depth + 1)).filter(Boolean);
    const line = children.map((child) => child.trim()).join('');
    const simple = [...node.querySelectorAll('*')].every((child) => inline.has(child.tagName.toUpperCase()));
    if (simple && open.length + line.length < 110 && !line.includes('\n')) return `${pad}${open}${line}</${tag}>`;
    return `${pad}${open}\n${children.join('\n')}\n${pad}</${tag}>`;
  };
  const tidy = code(part, 0);

  // On the page an example is only a picture of a state: it announces nothing, is no landmark and has its own ids.
  const suffix = `-x${number}`;
  const ids = new Set(all(part).map((element) => element.id).filter(Boolean));
  for (const element of all(part)) {
    if (element.id) element.id += suffix;
    if (element.name) element.setAttribute('name', element.getAttribute('name') + suffix);
    for (const name of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
      const value = element.getAttribute(name);
      if (!value) continue;
      const known = value.split(/\s+/).filter((id) => ids.has(id));
      if (known.length) element.setAttribute(name, known.map((id) => id + suffix).join(' '));
      else element.removeAttribute(name);
    }
    element.removeAttribute('aria-live');
    element.removeAttribute('aria-modal');
    const role = element.getAttribute('role');
    if (['alert', 'status', 'timer'].includes(role)) element.removeAttribute('role');
    if (['dialog', 'region'].includes(role)) element.setAttribute('role', 'group');
    const href = element.getAttribute('href');
    if (href?.startsWith('../../')) element.setAttribute('href', `../../mocks/${href.slice(6)}`);
  }
  // A page has one h1, so an example draws its own as an h2 with the same style: see examples.css.
  for (const title of all(part).filter((element) => element.tagName === 'H1')) {
    const copy = document.createElement('h2');
    copy.innerHTML = title.innerHTML;
    for (const { name, value } of title.attributes) copy.setAttribute(name, value);
    copy.classList.add('ds-h1');
    title.replaceWith(copy);
  }
  return { html: part.outerHTML.replace(/>\s+</g, '> <').replace(/[ \n]+/g, ' '), code: tidy };
}

const browser = await chromium.launch();
const page = await browser.newPage();
const cuts = [];
for (const [number, { mock, selector, edit }] of requests.entries()) {
  const source = mocks.get(mock);
  if (!source) throw new Error(`There is no mock ${mock}`);
  const found = await page.evaluate(cut, { html: source.html, selector, number, edit });
  if (!found) throw new Error(`${mock} has no ${selector}`);
  cuts.push({ html: fullNames(found.html), code: fullNames(found.code) });
}
// Windows onto a part: where the part is on a screen of that size, and where the numbered pieces are in it.
const anatomies = new Map(
  components.flatMap(({ anatomy }) => {
    const number = anatomy.figure.match(/⟦shot (\d+)⟧/)?.[1];
    return number ? [[Number(number), anatomy.parts.map(([selector]) => selector)]] : [];
  }),
);
await Promise.all(
  Array.from({ length: 4 }, async (_, lane) => {
    const tab = await browser.newPage({ reducedMotion: 'reduce' });
    for (const [number, item] of shots.entries()) {
      if (number % 4 !== lane) continue;
      await tab.setViewportSize({ width: item.width, height: item.height });
      await tab.goto(new URL(`mocks/${item.mock}.html?chrome=0&theme=light`, docs).href);
      await tab.evaluate(() => document.fonts.ready);
      item.box = await tab.evaluate(
        ([selector, parts, width, height]) => {
          const part = document.querySelector(selector);
          const all = [part, ...(part.matches('.band, .podium__band') ? [part.querySelector('.line')] : [])].map((element) => element.getBoundingClientRect());
          const left = Math.max(0, Math.round(Math.min(...all.map((box) => box.left)) - 16));
          const top = Math.max(0, Math.round(Math.min(...all.map((box) => box.top)) - 16));
          const right = Math.min(width, Math.round(Math.max(...all.map((box) => box.right)) + 16));
          const bottom = Math.min(height, Math.round(Math.max(...all.map((box) => box.bottom)) + 16));
          return {
            left,
            top,
            width: right - left,
            height: bottom - top,
            parts: parts.map((name) => {
              const found = part.matches(name) ? part : part.querySelector(name);
              const box = found?.getBoundingClientRect();
              return box && [Math.max(0, Math.round(((box.left - left) / (right - left)) * 100)), Math.max(0, Math.round(((box.top - top) / (bottom - top)) * 100))];
            }),
          };
        },
        [item.selector, anatomies.get(number) ?? [], item.width, item.height],
      );
      const lost = (anatomies.get(number) ?? []).filter((_, index) => !item.box.parts[index]);
      if (lost.length) throw new Error(`${item.mock} ${item.selector} has no ${lost.join(', ')}`);
    }
  }),
);
await browser.close();
const view = ({ mock, width, height, box }) => {
  const used = [];
  const numbers = box.parts.map(([x, y], index) => {
    while (used.some(([a, b]) => Math.abs(a - x) < 4 && Math.abs(b - y) < 10)) x += 5;
    used.push([x, y]);
    return `<span class="ds-callout" aria-hidden="true" style="left: ${x}%; top: ${y}%">${index + 1}</span>`;
  });
  return `<div class="ds-shot" style="--w: ${box.width}; --h: ${box.height}"><div class="ds-frame__view"><iframe data-mock="../../mocks/${mock}.html" title="${escape(mock)}, a part" loading="lazy" tabindex="-1" inert style="--fw: ${width}; --fh: ${height}; --x: ${box.left}; --y: ${box.top}"></iframe></div>${numbers.join('')}</div>`;
};
const fill = (html) =>
  html
    .replace(/⟦shot (\d+)⟧/g, (_, number) => view(shots[number]))
    .replace(/⟦(\d+)⟧/g, (_, number) => cuts[number].html)
    .replace(/⟦code (\d+)⟧/g, (_, number) => escape(cuts[number].code));

// Pieces of a page ----------------------------------------------------------------------------------------------------
const slug = (item, folder, at) => `${at}${folder}/${item.id}.html`;
function menu(at) {
  const group = (title, folder, items) =>
    `    <details open><summary>${title}</summary><ul>\n${items.map((item) => `      <li><a href="${slug(item, folder, at)}">${item.name}</a></li>`).join('\n')}\n    </ul></details>`;
  return `  <nav class="ds-nav" aria-label="Design system">
    <div class="ds-nav__brand"><a href="${at}index.html">Telo Run</a><button class="ds-theme-toggle" type="button" aria-pressed="false">Night</button></div>
${group('Foundations', 'foundations', foundations)}
${group('Components', 'components', components)}
${group('Patterns', 'patterns', patterns)}
  </nav>`;
}
function shell({ title, lead, kicker, sections, at }) {
  const toc = sections.length
    ? `\n      <ul class="ds-toc">${sections.map(([id, name]) => `<li><a href="#${id}">${name}</a></li>`).join('')}</ul>`
    : '';
  const body = sections
    .map(
      ([id, name, html, reason]) =>
        `    <section class="ds-section" id="${id}"${reason ? ` data-na="${escape(reason)}"` : ''}><h2><a href="#${id}">${name}</a></h2>\n${reason ? `      <p class="ds-na">${reason}</p>` : html}\n    </section>`,
    )
    .join('\n\n');
  const plain = lead.replace(/<[^>]+>/g, '');
  return fill(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Telo Run design system</title>
<meta name="description" content="${escape(plain)}">
<link rel="icon" href="${at}../design-rounds/approved/brand/logo-small.svg">
<link rel="stylesheet" href="${at}tokens/tokens.css">
<link rel="stylesheet" href="${at}assets/components.css">
<link rel="stylesheet" href="${at}assets/examples.css">
<link rel="stylesheet" href="${at}../mocks/assets/pictures.css">
<link rel="stylesheet" href="${at}assets/ds.css">
</head>
<body id="top">
<a class="skip-link" href="#main">Skip to content</a>
<div class="ds-shell">
${menu(at)}
  <main id="main" class="ds-main">
    <header class="ds-header">
      <p class="ds-kicker">${kicker}</p>
      <h1>${title}</h1>
      <p class="ds-lead">${lead}</p>${toc}
    </header>

${body}

    <footer class="ds-footer"><span>Taken from <a href="${at}../mocks/index.html">the mocks</a> of the approved design</span><a href="#top">Back to top</a></footer>
  </main>
</div>
<script src="${at}assets/ds.js"></script>
</body>
</html>
`);
}

function valueCells(name) {
  if (!colourTokens.test(name)) return `<td colspan="2"><span data-token="${name}"></span></td>`;
  return ['light', 'dark']
    .map(
      (theme) =>
        `<td><span class="ds-swatch-cell" data-theme="${theme}"><i data-token="${name}" data-swatch></i><span data-token="${name}"></span></span></td>`,
    )
    .join('');
}
const table = (heads, rows) =>
  `      <div class="ds-table-wrap" role="group" aria-label="Table: ${heads.map(escape).join(', ')}"><table class="ds-table"><thead><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>\n${rows.map((row) => `        <tr>${row}</tr>`).join('\n')}\n      </tbody></table></div>`;
const pairRow = ({ note, fg, bg, min }) =>
  `<div class="ds-pair">${min < 4.5 ? '<i class="ds-pair__mark"></i>' : ''}<span${min < 4.5 ? '' : ' class="ds-pair__words"'}>${note}</span><span class="ds-pair__ratio" data-contrast="${fg}|${bg}" data-min="${min}"></span></div>`;
function pairList(list) {
  return `      <div class="ds-themes">${['light', 'dark']
    .map(
      (theme) =>
        `<div data-theme="${theme}"><div class="ds-stack" style="gap: var(--space-2)">${list
          .filter((pair) => !pair.themes || pair.themes.includes(theme))
          .map((pair) => pairRow(pair))
          .join('')}</div></div>`,
    )
    .join('')}</div>`;
}

// Foundations ---------------------------------------------------------------------------------------------------------
const homes = Object.fromEntries(foundations.map((item) => [item.id, []]));
for (const token of tokens) {
  const home = foundations.find((item) => item.prefixes.some((prefix) => token.name.startsWith(prefix)));
  if (!home) throw new Error(`No foundation page lists ${token.name}`);
  homes[home.id].push(token);
}
const tokenTable = (list) =>
  table(
    ['Token', 'For', 'By day', 'At night'],
    list.map(
      ({ name, note }) => `<td data-token-home="${name}"><code>${name}</code></td><td>${note}</td>${valueCells(name)}`,
    ),
  );
// The styles of h1 for the examples, which cannot have one.
const pages = new Map();
pages.set(
  'assets/examples.css',
  `/* Written by tools/design-system/build.mjs. An example on a page draws its h1 as an h2, with these styles of components.css. */\n${rules
    .filter((rule) => /\bh1\b/.test(rule.selector) && rule.classes.length)
    .map((rule) => rule.print.replace(/\bh1\b/g, 'h2.ds-h1'))
    .join('\n')}\n`,
);

const tools = { homes, pairs, pairList, table, icons };
for (const item of foundations) {
  const list = homes[item.id];
  const sections = [
    ...item.sections(tools),
    [
      'tokens',
      'Tokens',
      list.length ? tokenTable(list) : '',
      list.length ? undefined : (item.noTokens ?? 'This page uses the tokens of the others.'),
    ],
  ];
  pages.set(`foundations/${item.id}.html`, shell({ title: item.name, lead: item.lead, kicker: 'Foundation', sections, at: '../' }));
}

// Components ----------------------------------------------------------------------------------------------------------
const documented = new Map();
function example({ caption, body, flush }) {
  const numbers = [...body.matchAll(/⟦(shot )?(\d+)⟧/g)].map((match) => (match[1] ? shots[match[2]].code : match[2]));
  const first = [...new Set(numbers)].slice(0, 3);
  return `      <div class="ds-example"><div class="ds-example__canvas"${flush ? ' style="padding: 0"' : ''}><div class="telo"><div class="ds-row">${body}</div></div></div>
        <div class="ds-example__caption"><span>${caption}</span></div>${
          first.length
            ? `\n        <details class="ds-example__code"><summary>HTML</summary><pre><code>${first.map((number) => `⟦code ${number}⟧`).join('\n')}</code></pre></details>`
            : ''
        }</div>`;
}
const list = (items) => `      <ul>\n${items.map((item) => `        <li>${item}</li>`).join('\n')}\n      </ul>`;
const matrix = ({ columns, rows, wide }) =>
  `      <div class="ds-matrix" role="group" aria-label="States"><table><thead><tr><th scope="col"><span class="sr">Variant</span></th>${columns.map((column) => `<th scope="col">${column}</th>`).join('')}</tr></thead><tbody>\n${rows
    .map(
      ([name, ...cells]) =>
        `        <tr><th scope="row">${name}</th>${cells.map((cell) => `<td>${cell ? `<div class="telo"${wide ? ' data-wide' : ''}>${cell}</div>` : '<span class="sr">None</span>–'}</td>`).join('')}</tr>`,
    )
    .join('\n')}\n      </tbody></table></div>`;
const both = (html) =>
  `      <div class="ds-themes"><div data-theme="light"><div class="telo">${html}</div></div><div data-theme="dark"><div class="telo">${html}</div></div></div>`;

for (const item of components) {
  const own = item.element ? rules.filter((rule) => rule.selector === item.element) : rulesFor(rules, item.blocks);
  const classes = [...new Set(own.flatMap((rule) => rule.classes))].filter((name) => item.blocks.some((block) => block.test(name))).sort();
  for (const name of [...classes, ...(item.extraClasses ?? [])]) {
    if (documented.has(name)) throw new Error(`.${name} is on ${documented.get(name)} and ${item.id}`);
    if (!classNotes[name]) throw new Error(`.${name} has no note in classes.mjs`);
    documented.set(name, item.id);
  }
  const shown = [...classes, ...(item.extraClasses ?? [])];
  const users = [...mocks].filter(([, mock]) => (item.element && mock.html.includes(`<${item.element}`)) || shown.some((name) => mock.classes.has(name)));
  const used = tokens.filter(({ name }) => own.some((rule) => rule.text.includes(`var(${name})`)) || item.tokens?.includes(name));
  const where = (name) => {
    const hits = own.flatMap((rule) =>
      [...rule.text.matchAll(/([\w-]+):\s*([^;{}]+);/g)].filter((m) => m[2].includes(`var(${name})`)).map((m) => m[1]),
    );
    return [...new Set(hits)].slice(0, 4).join(', ') || 'In the markup';
  };
  const byScreen = Map.groupBy(users, ([, mock]) => mock.screen);
  const a11y = item.accessibility;
  const sizes = item.sizes;
  const sections = [
    ['overview', 'Overview', `      <p>${item.overview}</p>`],
    [
      'anatomy',
      'Anatomy',
      `      <div class="ds-anatomy"><figure class="ds-anatomy__figure"><div class="telo">${item.anatomy.figure}</div>${item.anatomy.figure.startsWith('⟦shot') ? '' : item.anatomy.parts.map((_, index) => `<span class="ds-callout" aria-hidden="true">${index + 1}</span>`).join('')}</figure>
        <ol class="ds-anatomy__list">\n${item.anatomy.parts.map(([part, name, note]) => `          <li${item.anatomy.figure.startsWith('⟦shot') ? '' : ` data-part="${escape(part.replace(/\bh1\b/, 'h2.ds-h1'))}"`}><div><b>${name}</b><small>${note}</small></div></li>`).join('\n')}\n        </ol></div>`,
    ],
    typeof item.variants === 'string'
      ? ['variants', 'Variants', `      <p>${item.variants}</p>`]
      : ['variants', 'Variants', item.variants.map(example).join('\n')],
    typeof sizes === 'string' ? ['sizes', 'Sizes', `      <p>${sizes}</p>`] : ['sizes', 'Sizes', list(sizes)],
    typeof item.states === 'string'
      ? ['states', 'States', `      <p>${item.states}</p>`]
      : ['states', 'States', `${item.states.matrix ? matrix(item.states.matrix) : ''}${item.states.frames ?? ''}${item.states.notes ? list(item.states.notes) : ''}`],
    ['responsive', 'Responsive', `${list(item.responsive.rules)}\n${item.responsive.frames ?? ''}`],
    ['theming', 'Theming', `      <p>${item.theming ?? 'Only its colours change at night. Sizes, shapes and words stay the same.'}</p>\n${item.themed ? both(item.themed) : ''}`],
    [
      'accessibility',
      'Accessibility',
      `      <h3>Role</h3><p>${a11y.role}</p>
      <h3>Keyboard</h3>
${table(['Key', 'Action'], a11y.keys.map(([key, action]) => `<td>${key.split(' ').map((one) => (/^[a-z,]/.test(one) ? one : `<kbd>${one}</kbd>`)).join(' ')}</td><td>${action}</td>`)).replace('class="ds-table"', 'class="ds-table ds-keys"')}
      <h3>Focus</h3><p>${a11y.focus}</p>
      <h3>Names</h3><p>${a11y.names}</p>
      <h3>Contrast</h3>
${pairList(a11y.contrast.map(([note, fg, bg, min = 4.5]) => ({ note, fg: `--color-${fg}`, bg: `--color-${bg}`, min })))}
      <h3>Movement</h3><p>${a11y.motion}</p>
      <h3>Touch</h3><p>${a11y.touch}</p>`,
    ],
    ['content', 'Content', list(item.content)],
    [
      'do-dont',
      "Do and don't",
      `      <div class="ds-dodont">${item.doDont.map(([kind, body, note]) => `<figure class="ds-${kind}">${body ? `<div class="ds-example__canvas"><div class="telo"><div class="ds-row">${body}</div></div></div>` : ''}<figcaption>${note}</figcaption></figure>`).join('\n        ')}</div>`,
    ],
    [
      'tokens',
      'Tokens',
      table(
        ['Sets', 'Token', 'By day', 'At night'],
        used.map(({ name }) => `<td>${where(name)}</td><td><code>${name}</code></td>${valueCells(name)}`),
      ),
      used.length ? undefined : 'It has no styles of its own.',
    ],
    [
      'code',
      'Code',
      `      <p>The examples above hold the markup.${shown.length ? ' These are all its classes.' : ' It has no class.'}</p>
${!shown.length ? '' : table(['Class', 'What it is', 'In the mocks'], shown.map((name) => `<td><code>.${name}</code></td><td>${classNotes[name]}</td><td>${[...mocks.values()].filter((mock) => mock.classes.has(name)).length || 'none'}</td>`))}
      <details class="ds-example__code"><summary>All its styles, ${own.length} rules</summary><pre><code>${escape(own.map((rule) => rule.print).join('\n'))}</code></pre></details>`,
    ],
    [
      'sources',
      'Sources',
      `      <p>In ${users.length} of the ${mocks.size} mocks:</p>
      <ul>\n${[...byScreen].map(([screen, found]) => `        <li><a href="../../mocks/${found[0][0]}.html">${screen.title}</a>, ${found.length} ${found.length === 1 ? 'state' : 'states'}</li>`).join('\n')}\n      </ul>
      <p>${item.drift ? `Changed or left open: ${item.drift}` : 'Nothing had to change.'}</p>
      <p>Still to check: ${item.open ? `${item.open}. ` : ''}a screen reader, real devices and other browsers, as for every component.</p>`,
    ],
  ];
  item.users = users.length;
  pages.set(`components/${item.id}.html`, shell({ title: item.name, lead: item.lead, kicker: `Component · ${item.group}`, sections, at: '../' }));
}
// Classes without a style, kept for tests or meaning, and every styled class must be on a page.
const styled = new Set(rules.flatMap((rule) => rule.classes));
const missing = [...styled].filter((name) => !documented.has(name));
if (missing.length) throw new Error(`No component page shows: ${missing.sort().join(', ')}`);

// Patterns ------------------------------------------------------------------------------------------------------------
const patternSections = ['Overview', 'When', 'Structure', 'States', 'Responsive', 'Accessibility', 'Content', "Do and don't", 'Sources'];
for (const item of patterns) {
  const sections = patternSections.map((name) => {
    const id = name === "Do and don't" ? 'do-dont' : name.toLowerCase();
    const value = item[id];
    if (!value) throw new Error(`${item.id} has no ${id}`);
    return [id, name, Array.isArray(value) ? list(value) : value];
  });
  pages.set(`patterns/${item.id}.html`, shell({ title: item.name, lead: item.lead, kicker: 'Pattern', sections, at: '../' }));
}

// Index and README ----------------------------------------------------------------------------------------------------
const card = (folder) => (item) => `<a class="ds-card" href="${folder}/${item.id}.html"><b>${item.name}</b><span>${item.lead}</span></a>`;
const cards = (items, folder) => `      <div class="ds-cards">${items.map(card(folder)).join('\n        ')}</div>`;
const groups = [...Map.groupBy(components, (item) => item.group)];
pages.set(
  'index.html',
  shell({
    title: 'Telo Run design system',
    lead: 'Everything the approved design decided, by day and at night. The course is above one line, and everything that is yours is below it.',
    kicker: 'Design system',
    at: '',
    sections: [
      [
        'rules',
        'Five rules',
        list([
          'Above the line is the course, and nothing covers a runner there, except a question that ends a run.',
          'Below the line is everything that is yours.',
          'Pink is you: your block, your line and your next move.',
          'A number you should not take at face value says so.',
          'Colour never speaks alone.',
        ]),
      ],
      [
        'start',
        'Start here',
        `      <div class="ds-cards">${[
          ['foundations', foundations, 'color'],
          ['foundations', foundations, 'typography'],
          ['foundations', foundations, 'layout'],
          ['components', components, 'button'],
          ['components', components, 'text-field'],
          ['components', components, 'dialog'],
        ]
          .map(([folder, items, id]) => card(folder)(items.find((item) => item.id === id)))
          .join('\n        ')}</div>`,
      ],
      ['foundations', 'Foundations', cards(foundations, 'foundations')],
      ['components', 'Components', groups.map(([name, items]) => `      <h3>${name}</h3>\n${cards(items, 'components')}`).join('\n')],
      ['patterns', 'Patterns', cards(patterns, 'patterns')],
      [
        'use',
        'How to use it',
        `${list([
          'Link <code>tokens/tokens.css</code>, then <code>assets/components.css</code>, and put the page in an element with the class <code>telo</code>.',
          'Copy the markup of an example, and use its class names.',
          'For night, set <code>data-theme="dark"</code> on the page. Without it the device decides.',
          'Read <code>tokens/tokens.json</code> where CSS does not reach. It is in the Design Tokens Community Group format.',
        ])}`,
      ],
      ['from', 'Where it comes from', `      <p>Taken on 1 January 2027 from the <a href="../mocks/index.html">${mocks.size} mocks</a> of the approved design, which is locked. The mocks use these same files.</p>`],
    ],
  }),
);

const readmeRows = {
  foundations: foundations.map((item) => `| [${item.name}](foundations/${item.id}.html) | ${item.lead.replace(/<[^>]+>/g, '')} |`).join('\n'),
  components: components
    .map((item) => `| [${item.name}](components/${item.id}.html) | ${item.group} | ${item.summary} | ${item.users} |`)
    .join('\n'),
  open: components
    .filter((item) => item.open)
    .map((item) => `| [${item.name}](components/${item.id}.html) | ${item.open[0].toUpperCase()}${item.open.slice(1)} |`)
    .join('\n'),
  patterns: patterns.map((item) => `| [${item.name}](patterns/${item.id}.html) | ${item.lead.replace(/<[^>]+>/g, '')} |`).join('\n'),
};
const headers = {
  foundations: '| Page | Covers |\n| --- | --- |',
  components: '| Component | Group | Variants and states | Mocks |\n| --- | --- | --- | --: |',
  open: '| Component | Still to check |\n| --- | --- |',
  patterns: '| Pattern | Covers |\n| --- | --- |',
};
let readme = await read('README.md', system);
for (const [name, rows] of Object.entries(readmeRows))
  readme = readme.replace(
    new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*(<!-- ${name}:end -->)`),
    (_, start, end) => `${start}\n\n${headers[name]}\n${rows}\n\n${end}`,
  );
pages.set('README.md', readme);

// Write or check ------------------------------------------------------------------------------------------------------
const stale = [];
for (const [path, text] of pages) {
  const now = await read(path, system).catch(() => null);
  if (now === text) continue;
  stale.push(path);
  if (!process.argv.includes('--check')) await writeFile(new URL(path, system), text);
}
for (const folder of ['foundations', 'components', 'patterns'])
  for (const file of await readdir(new URL(`${folder}/`, system)))
    if (file.endsWith('.html') && !pages.has(`${folder}/${file}`)) {
      stale.push(`${folder}/${file}`);
      if (!process.argv.includes('--check')) await rm(new URL(`${folder}/${file}`, system));
    }
if (process.argv.includes('--check')) {
  if (stale.length) console.error(`Out of date: ${stale.join(', ')}. Run npm run design-system.`);
  process.exitCode = stale.length ? 1 : 0;
} else console.log(`${pages.size - 2} pages, ${cuts.length} examples cut from the mocks, ${stale.length} files changed`);
