// Acceptance Test
// Traces to: L2-107
// Description: the workspace builds to static files, with strict types and no test hooks
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { test } from 'node:test';
import { dist, filesUnder, frontend } from './workspace-files.mjs';

const config = readFileSync(join(frontend, 'tsconfig.json'), 'utf8');

test('the workspace is strict', () => {
  for (const option of ['strict', 'noUncheckedIndexedAccess', 'strictTemplates'])
    assert.match(config, new RegExp(`"${option}": true`), `tsconfig.json: ${option} is off`);
});

test('the workspace builds to static files', () => {
  assert.ok(existsSync(join(dist, 'index.html')), 'run npm run build first: dist/run/browser/');
  const kinds = new Set(filesUnder(dist, '').map((file) => extname(file)));
  const allowed = ['.html', '.js', '.css', '.svg', '.png', '.jpg', '.ico', '.json', '.webmanifest'];
  const others = [...kinds].filter(
    (kind) =>
      ![
        ...allowed,
        '.woff2',
        '.glb',
        '.ktx2',
        '.wasm',
        '.webp',
        '.bin',
        '.hdr',
        '.txt',
        '.md',
      ].includes(kind),
  );
  assert.deepEqual(others, [], 'dist/run/browser/: static files only');
  assert.ok(!existsSync(join(frontend, 'dist/run/server')), 'dist/run/server/: no server code');
});

test('the published build has no test hooks', () => {
  for (const file of filesUnder(dist, '.js'))
    assert.ok(!readFileSync(file, 'utf8').includes('teloRunTest'), `${file}: holds the test hooks`);
});
