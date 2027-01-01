// Acceptance Test
// Traces to: L2-107
// Description: Web Bluetooth stays in the drivers
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { examples, projects } from './paths.mjs';
import { bluetoothBreaches, describeBreaches } from './rules.mjs';

test('Web Bluetooth stays in the drivers', () => {
  assert.ok(existsSync(join(projects, 'infrastructure/src/public-api.ts')), 'no sources to check');
  assert.equal(describeBreaches(bluetoothBreaches(projects)), '');
});

test('a failing check says where and why', () => {
  const said = describeBreaches(bluetoothBreaches(join(examples, 'bluetooth')));
  assert.match(said, /^run\/src\/bad\.ts: Web Bluetooth: only infrastructure/);
  assert.doesNotMatch(said, /infrastructure\/src\/bluetooth\/good\.ts:/);
});
