// Acceptance Test
// Traces to: L2-107
// Description: calculations depend on no framework, and no import points upwards
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { examples, projects } from './paths.mjs';
import { describeBreaches, importBreaches, mayImport } from './rules.mjs';

test('calculations depend on no framework', () => {
  for (const library of Object.keys(mayImport))
    assert.ok(existsSync(join(projects, library, 'src/public-api.ts')), `${library} is missing`);
  assert.equal(describeBreaches(importBreaches(projects)), '');
});

test('a failing check says where and why', () => {
  const said = describeBreaches(importBreaches(join(examples, 'imports')));
  assert.match(said, /domain\/src\/bad\.ts: pure domain: .*@angular\/core/);
  assert.match(said, /domain\/src\/bad\.ts: pure domain: .*Math\.random/);
  assert.match(
    said,
    /api\/src\/bad\.ts: allowed imports: api may not import @telo-run\/components/,
  );
  assert.doesNotMatch(said, /good\.ts/);
});
