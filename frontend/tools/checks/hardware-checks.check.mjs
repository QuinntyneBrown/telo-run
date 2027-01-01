// Acceptance Test
// Traces to: L2-110, L2-111
// Description: the checklist lists every hardware criterion, each not verified until the owner dates it
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { frontend } from './workspace-files.mjs';

const docs = join(frontend, '..', 'docs');
const read = (...path) => readFileSync(join(docs, ...path), 'utf8');

const hardwareRequirements = (specs) =>
  specs
    .split(/\n(?=## L2-)/)
    .filter((block) => /\*\*Verify with:\*\*.*hardware/i.test(block))
    .map((block) => /^## (L2-\d+)/.exec(block)[1]);

const rows = (checklist) =>
  checklist.split('\n').filter((line) => line.startsWith('|') && /\bL2-\d+/.test(line));

const breaches = (specs, checklist) => {
  const listed = rows(checklist).join('\n');
  return [
    ...hardwareRequirements(specs)
      .filter((id) => !listed.includes(id))
      .map((id) => `${id} is marked for hardware and is not in the checklist`),
    ...rows(checklist)
      .filter(
        (row) =>
          !/\|\s*(not verified|verified \d{4}-\d{2}-\d{2}|failed \d{4}-\d{2}-\d{2})\s*\|$/.test(
            row,
          ),
      )
      .map((row) => `a row has no state: ${row}`),
    ...(/safety key/.test(checklist) ? [] : ['running checks do not mention the safety key']),
  ];
};

test('every hardware criterion is listed and unverified until dated', () => {
  assert.deepEqual(breaches(read('specs', 'L2.md'), read('hardware-checks.md')), []);
});

test('a failing check says why', () => {
  const said = breaches(
    '## L2-001: x\n**Verify with:** hardware checklist',
    '| c | L2-002 | done |',
  );
  assert.match(said.join('\n'), /L2-001 is marked for hardware/);
  assert.match(said.join('\n'), /a row has no state/);
  assert.match(said.join('\n'), /safety key/);
});
