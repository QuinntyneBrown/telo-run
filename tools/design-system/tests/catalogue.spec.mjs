import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { readRules, readTokens } from '../styles.mjs';
import { docs, expect, readDoc, test } from './fixtures.mjs';

test('the pages and the README are as the builder writes them from the mocks', async () => {
  const { stderr } = await promisify(execFile)(process.execPath, [fileURLToPath(new URL('../build.mjs', import.meta.url)), '--check']).catch((error) => error);
  expect(stderr).toBe('');
});

test('every class with a style is explained on one component page', async () => {
  const styled = new Set(readRules(await readDoc('design-system/assets/components.css')).flatMap((rule) => rule.classes));
  const pages = await Promise.all(readdirSync(new URL('design-system/components/', docs)).map((file) => readDoc(`design-system/components/${file}`)));
  const explained = pages.flatMap((html) => [...html.matchAll(/<tr><td><code>\.([\w-]+)<\/code>/g)].map((match) => match[1]));
  expect(new Set(explained).size).toBe(explained.length);
  expect([...styled].filter((name) => !explained.includes(name))).toEqual([]);
});

test('every token is listed on one foundation page, and the README lists every page', async () => {
  const tokens = readTokens(await readDoc('design-system/tokens/tokens.css')).map(({ name }) => name);
  const files = (folder) => readdirSync(new URL(`design-system/${folder}/`, docs)).map((file) => `${folder}/${file}`);
  const pages = await Promise.all(files('foundations').map((path) => readDoc(`design-system/${path}`)));
  const listed = pages.flatMap((html) => [...html.matchAll(/data-token-home="([^"]+)"/g)].map((match) => match[1]));
  expect(listed.sort()).toEqual(tokens.sort());

  const readme = await readDoc('design-system/README.md');
  for (const path of [...files('foundations'), ...files('components'), ...files('patterns')]) expect.soft(readme).toContain(`](${path})`);
});
