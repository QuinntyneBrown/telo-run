import { expect, mocks, readDoc, test } from './fixtures.mjs';

// One source for the look: the design system holds it, and the mocks only use it.
const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const rawColour = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch|lab)a?\(/i;

test('the mocks hold no component styles and no values of their own', async () => {
  const components = withoutComments(await readDoc('mocks/assets/ui.css')).trim();
  expect(components).toBe("@import url('../../design-system/assets/components.css');");

  const names = withoutComments(await readDoc('mocks/assets/tokens.css'));
  expect(names).toContain("@import url('../../design-system/tokens/tokens.css');");
  expect(names).not.toMatch(rawColour);
  const own = [...names.matchAll(/^\s*(--[\w-]+): ([^;]+);/gm)].filter(([, , value]) => !value.includes('var(--'));
  // Only the gallery's pill shape and its missing shadow, which Telo Run does not have
  expect(own.map(([, name]) => name)).toEqual(['--radius-full', '--shadow-1']);
});

test('the components name a token for every colour, and only tokens that exist', async () => {
  const css = withoutComments(await readDoc('design-system/assets/components.css'));
  const tokens = withoutComments(await readDoc('design-system/tokens/tokens.css'));
  // Some parts get a position or a picture from the markup or from the list of pictures.
  const markup = [await readDoc('mocks/assets/pictures.css'), ...(await Promise.all(mocks.map(({ path }) => readDoc(`mocks/${path}.html`))))];
  const declared = new Set([...`${tokens}${css}${markup.join('')}`.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const used = new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]));
  expect([...used].filter((name) => !declared.has(name))).toEqual([]);
  expect(css).not.toMatch(rawColour);
});

test('a mock is drawn with the files of the design system', async ({ styles }) => {
  await styles.open('pages/home/default');
  const sheets = await styles.sheets();
  expect(sheets).toContain('design-system/tokens/tokens.css');
  expect(sheets).toContain('design-system/assets/components.css');
  expect(await styles.fonts()).toContain('design-system/assets/fonts/archivo-latin.woff2');
});

for (const theme of ['light', 'dark'])
  test(`colours that meet can be told apart, ${theme}`, async ({ styles }) => {
    const { pairs } = JSON.parse(await readDoc('design-system/tokens/contrast-pairs.json'));
    expect(pairs.length).toBeGreaterThan(30);
    await styles.open('pages/home/default', theme);
    for (const { fg, bg, min, note } of pairs)
      expect.soft(await styles.contrast(fg, bg), `${note}: ${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
  });

test('tokens.json holds the value of every token, by day and at night', async () => {
  const css = withoutComments(await readDoc('design-system/tokens/tokens.css'));
  const json = JSON.parse(await readDoc('design-system/tokens/tokens.json'));
  const found = new Map();
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    const own = node.$extensions?.['com.agent-toolkit'];
    if (own) found.set(own.css, { day: node.$value, night: own.themes?.dark?.$value });
    for (const [name, child] of Object.entries(node)) if (!name.startsWith('$')) visit(child);
  };
  visit(json);

  const read = (block) => [...block.matchAll(/(--[\w-]+): ([^;]+);/g)].map((match) => match.slice(1));
  // A token that only stands for another one is written as {palette.ink.800}
  const reference = (value) => value.replace(/^var\(--([\w-]+)\)$/, (_, name) => `{${name.replaceAll('-', '.')}}`);
  const [, always, day, night] = css.match(/:root \{([^}]*)\}[\s\S]*?:root,\s*\[data-theme='light'\] \{([^}]*)\}[\s\S]*?\[data-theme='dark'\] \{([^}]*)\}/);
  const expected = [...read(always), ...read(day)];
  expect([...found.keys()].sort()).toEqual(expected.map(([name]) => name).sort());
  const simple = ([, value]) => /^(#|rgb|var\(--[\w-]+\)$|-?[\d.]+(px|rem|em|ms|%)$)/.test(value);
  for (const [name, value] of expected.filter(simple)) expect.soft(found.get(name).day, name).toBe(reference(value));
  for (const [name, value] of read(night)) expect.soft(found.get(name).night, `${name} at night`).toBe(reference(value));
});
