// Acceptance Test
// Traces to: L2-017
// Description: no firmware-update service is ever requested
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { projects } from './paths.mjs';
import { filesUnder } from './rules.mjs';

// The data channel of the owner's band, and its two characteristics. Nothing else may be named.
const allowed = ['7e400001', '7e400002', '7e400003'];
const forbidden = /00010203-0405-0607-0809-0a0b0c0d1912|0xfe59|0000fe59|5833ff0|['"]fe59['"]/i;

const breaches = (text) => {
  const found = [];
  if (forbidden.test(text)) found.push('names a firmware-update service');
  for (const [id] of text.matchAll(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
  ))
    if (!allowed.includes(id.slice(0, 8).toLowerCase()))
      found.push(`uses the unlisted service ${id}`);
  return found;
};

test('no firmware-update service is ever requested', () => {
  const sources = filesUnder(projects, '.ts').filter((file) => !file.endsWith('.spec.ts'));
  assert.ok(sources.length > 0);
  for (const file of sources) assert.deepEqual(breaches(readFileSync(file, 'utf8')), [], file);
});

test('a failing check says why', () => {
  assert.deepEqual(breaches("services: ['0xFE59']"), ['names a firmware-update service']);
  assert.match(breaches('00010203-0405-0607-0809-0a0b0c0d1912').join(), /firmware-update/);
});
