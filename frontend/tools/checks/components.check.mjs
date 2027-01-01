// Acceptance Test
// Traces to: L2-107
// Description: components have a folder, three files, BEM names and tokens
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { examples, projects } from './paths.mjs';
import { componentBreaches, describeBreaches } from './rules.mjs';

test('components follow the style', () => {
  assert.ok(existsSync(join(projects, 'run/src/app/app.ts')), 'the app has no root component');
  assert.equal(describeBreaches(componentBreaches(projects)), '');
});

test('a failing check says where and why', () => {
  const said = describeBreaches(componentBreaches(join(examples, 'components')));
  assert.match(said, /bad-card\/bad-card\.scss: design tokens: fixed value #fff; use a token/);
  assert.match(said, /bad-card\/bad-card\.scss: design tokens: fixed value 12px; use a token/);
  assert.match(said, /bad-card\/bad-card\.html: BEM names: \.cardTitle is not in block bad-card/);
  assert.match(said, /loose\.ts: component folder:/);
  assert.match(said, /loose\.ts: component files: loose\.html is missing/);
  assert.doesNotMatch(said, /good-card/);
});
