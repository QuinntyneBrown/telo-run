// Acceptance Test
// Traces to: L2-016
// Description: the app holds no treadmill connection, and no control says "Stop" alone
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { projects } from './paths.mjs';
import { filesUnder } from './rules.mjs';

const connection = /0x1826|00001826-|fitness.?machine|treadmill.?driver|belt.?(command|control)/i;
const bareStop = /<(button|a)\b[^>]*>\s*Stop\s*<\/\1>/;

const breaches = (text) => [
  ...(connection.test(text) ? ['connects to a treadmill'] : []),
  ...(bareStop.test(text) ? ['has a control that says only "Stop"'] : []),
];

test('no treadmill connection, and no bare Stop', () => {
  const sources = ['.ts', '.html']
    .flatMap((ending) => filesUnder(projects, ending))
    .filter((file) => !file.endsWith('.spec.ts'));
  assert.ok(sources.length > 0);
  for (const file of sources) assert.deepEqual(breaches(readFileSync(file, 'utf8')), [], file);
});

test('a failing check says why', () => {
  assert.deepEqual(breaches('services: [0x1826]'), ['connects to a treadmill']);
  assert.deepEqual(breaches('<button type="button">Stop</button>'), [
    'has a control that says only "Stop"',
  ]);
});
