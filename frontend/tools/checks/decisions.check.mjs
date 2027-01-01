// Acceptance Test
// Traces to: L2-107
// Description: choices are recorded. A slice that is built adds its record here.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { examples, repository } from './paths.mjs';
import { decisionBreaches, describeBreaches } from './rules.mjs';

const built = [
  'workspace-and-allowed-imports',
  'one-engine-fed-by-commands',
  'calorie-equations-and-their-order',
  'how-simulated-runners-pace',
  'no-treadmill-interface',
];

test('choices are recorded', () => {
  assert.equal(describeBreaches(decisionBreaches(join(repository, 'docs/adr'), built)), '');
});

test('a failing check says where and why', () => {
  const said = describeBreaches(decisionBreaches(join(examples, 'adr'), ['bad', 'good', 'none']));
  assert.match(said, /0001-bad\.md: decision records: "## Consequences" is missing/);
  assert.match(said, /NNNN-none\.md: decision records: the record is missing/);
  assert.doesNotMatch(said, /good/);
});
