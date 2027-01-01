// Compares every mock with the approved design, pixel by pixel.
//
//   node tools/mocks/compare.mjs                     compares the mocks with the pinned captures in docs/mocks/reference.json
//   node tools/mocks/compare.mjs --design <address>  compares them with a running build of the design, and pins its captures
//
// Options: --size 360x800 --theme dark --only '^race/' --workers 5 --browser <path of another Chromium>
//
// The pinned captures are the SHA-256 of each picture of the design. They only hold for the browser and system written beside
// them, because another one draws letters in another way. Pictures that differ are saved in docs/mocks/.cache/compare/.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { release } from 'node:os';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { serveMocks } from './serve.mjs';

const { values: options } = parseArgs({
  options: {
    design: { type: 'string' },
    size: { type: 'string', multiple: true },
    theme: { type: 'string', multiple: true },
    only: { type: 'string' },
    workers: { type: 'string', default: '5' },
    browser: { type: 'string' },
  },
});
const sizes = options.size ?? ['360x800', '768x1024', '1280x800'];
const themes = options.theme ?? ['light', 'dark'];
const folders = { page: 'pages', dialog: 'dialogs', notification: 'notifications' };
const mocks = new URL('../../docs/mocks/', import.meta.url);
const pinned = new URL('reference.json', mocks);
const differences = new URL('.cache/compare/', mocks);

// Nothing moves and the text cursor does not blink, so that each page is drawn as it stands at the end.
const STILL =
  '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }';

async function capture(page, address) {
  await page.goto('about:blank');
  await page.goto(address);
  await page.locator('.telo').waitFor();
  await page.addStyleTag({ content: STILL });
  await page.evaluate(async () => {
    // The design's framework cuts "5 km" into two pieces of text, and a browser spaces letters differently across a cut.
    document.querySelector('.telo').normalize();
    await document.fonts.ready;
    const pictures = new Set();
    for (const element of document.querySelectorAll('.telo, .telo *')) {
      for (const match of getComputedStyle(element).backgroundImage.matchAll(/url\("([^"]+)"\)/g))
        pictures.add(match[1]);
    }
    await Promise.all(
      [...pictures].map((source) => {
        const image = new Image();
        image.src = source;
        return image.decode();
      }),
    );
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
  // The browser finishes some edges a moment later, so a page counts as drawn when two pictures in a row are the same.
  await page.waitForTimeout(300);
  let picture = await page.screenshot({ fullPage: true });
  for (let tries = 0; tries < 8; tries++) {
    await page.waitForTimeout(150);
    const next = await page.screenshot({ fullPage: true });
    const settled = next.equals(picture);
    picture = next;
    if (settled) break;
  }
  return { picture, hash: createHash('sha256').update(picture).digest('hex') };
}

const manifest = JSON.parse(await readFile(new URL('manifest.json', mocks), 'utf8'));
const only = new RegExp(options.only ?? '.');
const states = manifest.screens.flatMap((screen) =>
  Object.entries(screen.design).map(([state, design]) => ({
    design,
    mock: `${folders[screen.kind]}/${screen.id}/${state}.html`,
  })),
);
const reference = JSON.parse(await readFile(pinned, 'utf8').catch(() => '{"captures":{}}'));
const server = await serveMocks();
const browser = await chromium.launch({ executablePath: options.browser });
const environment = {
  browser: `Chromium ${browser.version()}`,
  system: `${process.platform} ${release()}`,
};
if (!options.design && JSON.stringify(reference.environment) !== JSON.stringify(environment)) {
  console.warn(
    `The captures were pinned with ${JSON.stringify(reference.environment)} and this is ${JSON.stringify(environment)}.`,
  );
  console.warn('Letters can differ by a shade. Use --design to compare with the design itself.');
}

// Some versions of Chromium smooth a rounded corner or a picture's edge to a neighbouring shade for no reason in the page:
// in version 161, replacing a style rule with an exact copy of itself is enough. A difference up to this many of the 255
// levels is reported as rounding, with its size. Anything above is a difference.
const ROUNDING = 8;

/** The pixels that differ and by how many of the 255 levels at most. */
function measure(page, pictures) {
  return page.evaluate(
    async (sources) => {
      const [one, two] = await Promise.all(
        sources.map(async (source) => {
          const bitmap = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${source}`)).blob(),
          );
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
          context.drawImage(bitmap, 0, 0);
          return context.getImageData(0, 0, bitmap.width, bitmap.height);
        }),
      );
      if (one.width !== two.width || one.height !== two.height)
        return { pixels: Infinity, levels: 255 };
      const result = { pixels: 0, levels: 0 };
      for (let at = 0; at < one.data.length; at += 4) {
        const levels = Math.max(
          ...[0, 1, 2].map((colour) => Math.abs(one.data[at + colour] - two.data[at + colour])),
        );
        if (levels) result.pixels++;
        result.levels = Math.max(result.levels, levels);
      }
      return result;
    },
    pictures.map((picture) => picture.toString('base64')),
  );
}

const tally = { equal: 0, again: 0, rounding: [], different: [] };
const queue = sizes.flatMap((size) =>
  themes.flatMap((theme) =>
    states.filter((state) => only.test(state.design)).map((state) => ({ ...state, size, theme })),
  ),
);

async function compare({ design, mock, size, theme }) {
  const [width, height] = size.split('x').map(Number);
  const key = `${size} ${theme}`;
  const seen = {
    design: new Set(options.design ? [] : reference.captures[key]?.[design]),
    mock: new Set(),
  };
  let shots;
  let gap;
  // The browser does not always draw one page the same way twice, and the two sides are equal when both drew the same picture.
  // A busy computer can take a picture too early, so what differs is taken again in a new window, up to four times.
  for (let attempt = 1; attempt <= 4; attempt++) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    shots = {};
    if (options.design)
      shots.design = await capture(
        page,
        `${options.design}#${design}/${theme === 'dark' ? 'night' : 'day'}`,
      );
    shots.mock = await capture(
      page,
      `${server.address}/docs/mocks/${mock}?chrome=0&theme=${theme}`,
    );
    for (const [side, shot] of Object.entries(shots)) seen[side].add(shot.hash);
    if ([...seen.mock].some((hash) => seen.design.has(hash))) gap = { pixels: 0, levels: 0 };
    else
      gap = options.design ? await measure(page, [shots.design.picture, shots.mock.picture]) : null;
    await context.close();
    if (gap && gap.levels <= ROUNDING) {
      if (attempt > 1) tally.again++;
      if (gap.levels === 0) tally.equal++;
      else tally.rounding.push({ name: `${key} ${design}`, ...gap });
      // The design's pictures first, then the mock's own when they were rounded the other way.
      if (options.design)
        (reference.captures[key] ??= {})[design] = [...new Set([...seen.design, ...seen.mock])];
      return;
    }
  }
  tally.different.push(
    `${key} ${design}${gap ? `: ${gap.pixels} pixels, up to ${gap.levels} levels` : ''}`,
  );
  await mkdir(differences, { recursive: true });
  for (const [side, shot] of Object.entries(shots)) {
    await writeFile(
      new URL(`${design.replace('/', '~')}-${size}-${theme}-${side}.png`, differences),
      shot.picture,
    );
  }
}

async function work() {
  for (let next = queue.shift(); next; next = queue.shift()) await compare(next);
}
const total = queue.length;
await Promise.all(Array.from({ length: Number(options.workers) }, work));
await browser.close();
await server.close();

if (options.design) {
  // Another process may have pinned another size meanwhile, so only this run's sizes and themes are replaced.
  const latest = JSON.parse(await readFile(pinned, 'utf8').catch(() => '{"captures":{}}'));
  for (const size of sizes) {
    for (const theme of themes) {
      const key = `${size} ${theme}`;
      latest.captures[key] = Object.fromEntries(
        Object.entries({ ...latest.captures[key], ...reference.captures[key] }).sort(),
      );
    }
  }
  latest.captures = Object.fromEntries(Object.entries(latest.captures).sort());
  await writeFile(
    pinned,
    `${JSON.stringify({ ...latest, environment, captures: latest.captures }, null, 1)}\n`,
  );
}
const most = (measureOf) => Math.max(0, ...tally.rounding.map(measureOf));
console.log(
  `${total} compared (${sizes.join(', ')}; ${themes.join(', ')}): ${tally.equal} with zero differing pixels,`,
);
console.log(
  `${tally.rounding.length} with rounding only (at most ${most((item) => item.pixels)} pixels and ${most((item) => item.levels)} of 255 levels), ${tally.different.length} different.`,
);
if (tally.again) console.log(`${tally.again} of them needed another capture.`);
for (const line of tally.different.sort()) console.log(`  ${line}`);
process.exitCode = tally.different.length ? 1 : 0;
