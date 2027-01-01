// Acceptance Test
// Traces to: L2-089
// Description: one file holds the headers; scripts have no unsafe source, and the page has no inline script
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { dist, repository } from './paths.mjs';

const headers = JSON.parse(readFileSync(join(dist, 'headers.json'), 'utf8'));
const policy = Object.fromEntries(
  headers['Content-Security-Policy']
    .split(';')
    .map((part) => part.trim().split(/\s+/))
    .map(([name, ...values]) => [name, values]),
);

test('scripts have no unsafe source', () => {
  for (const unsafe of ["'unsafe-inline'", "'unsafe-eval'", '*'])
    assert.ok(!policy['script-src'].includes(unsafe), unsafe);
  assert.deepEqual(policy['object-src'], ["'none'"]);
  assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
  const page = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.deepEqual(page.match(/<script(?![^>]*\bsrc=)[^>]*>|\son[a-z]+=/g), null);
});

test('the other headers are set, and the deployment guide quotes each one', () => {
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.match(headers['Permissions-Policy'], /\bbluetooth=\(self\)/);
  const guide = readFileSync(join(repository, 'docs/deployment.md'), 'utf8');
  for (const [name, value] of Object.entries(headers))
    assert.ok(guide.includes(`| \`${name}\` | \`${value}\` |`), `docs/deployment.md: ${name}`);
});
