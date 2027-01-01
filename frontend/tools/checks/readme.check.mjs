// Acceptance Test
// Traces to: L2-108
// Description: the README answers the main questions
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { repository } from './paths.mjs';
import { describeBreaches, readmeBreaches } from './rules.mjs';

const readme = readFileSync(join(repository, 'README.md'), 'utf8');

test('the README answers the main questions', () => {
  assert.equal(describeBreaches(readmeBreaches(readme)), '');
  assert.match(readme, /http:\/\/localhost:4200/);
  assert.match(readme, /Node\.js.* 24/);
  assert.doesNotMatch(readme, /There is no app/i);
});

test('a failing check says where and why', () => {
  assert.match(
    describeBreaches(readmeBreaches('# Telo Run')),
    /README\.md: README: it does not say how to start it/,
  );
});
