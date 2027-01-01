import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, test } from 'node:test';
import { COURSE_FILE, DEFAULT_INPUTS } from '../build-course-data.mjs';
import { checkCourseData, documentProblems, shapeProblems, sourceProblems } from '../course-data.check.mjs';

const SCRIPT = fileURLToPath(new URL('../build-course-data.mjs', import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(DEFAULT_INPUTS, `${name}.json`), 'utf8'));
const LAT = 46.01;
const EAST = 1 / (111320 * Math.cos((LAT * Math.PI) / 180)); // degrees of longitude in a metre, nearly

let folder;
before(() => { folder = mkdtempSync(join(tmpdir(), 'course-')); });
after(() => rmSync(folder, { recursive: true, force: true }));

/** A 400 m square whose ends are `apart` metres from each other, with a hill of 8 m and `missing` heights. */
function square({ apart = 0, missing = [] } = {}) {
  const north = 1 / 111175;
  const corners = [[0, 0], [100, 0], [100, 100], [0, 100], [0, apart]];
  return {
    route: { points: corners.map(([x, y]) => [7.77 + x * EAST, LAT + y * north]) },
    heights: { stepMetres: 2, heights: Array.from({ length: 200 }, (_, i) => (missing.includes(i) ? null : 2000 + 4 - 4 * Math.cos((i / 200) * 2 * Math.PI))) },
    place: { id: 'square', name: 'Square', country: 'Nowhere', attribution: 'Test', sections: [{ name: 'All', file: 'all' }] },
  };
}

function build(inputs, name) {
  const from = mkdtempSync(join(folder, `${name}-`));
  for (const [key, value] of Object.entries(inputs)) writeFileSync(join(from, `${key}.json`), JSON.stringify(value));
  const output = join(from, 'out', 'course.json');
  const run = spawnSync(process.execPath, [SCRIPT, from, output], { encoding: 'utf8' });
  return { ...run, output, course: existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : null };
}
const gap = (metres) => Array.from({ length: metres / 2 - 1 }, (_, i) => 51 + i);

describe('the real course file', () => {
  test('the data, its origin and its document agree (L2-052 AC1 to AC3, L2-053 AC1)', () => {
    assert.deepEqual(checkCourseData(), []);
  });

  test('the script repeats itself (L2-052 AC4)', () => {
    const inputs = Object.fromEntries(['route', 'heights', 'place'].map((n) => [n, read(n)]));
    const sums = ['one', 'two'].map((n) => createHash('sha256').update(readFileSync(build(inputs, n).output)).digest('hex'));
    assert.equal(sums[0], sums[1]);
    assert.equal(sums[0], createHash('sha256').update(readFileSync(COURSE_FILE)).digest('hex'));
  });

  test('points are at most 4 m apart', () => {
    const { points } = JSON.parse(readFileSync(COURSE_FILE, 'utf8'));
    assert.ok(points.every((p, i) => i === 0 || p.d - points[i - 1].d <= 4.01));
  });
});

describe('the script on small examples', () => {
  test('a square lap closes, with its hill', () => {
    const { course, status } = build(square(), 'square');
    assert.equal(status, 0);
    assert.deepEqual(shapeProblems(course), []);
    assert.ok(Math.abs(course.lapMetres - 400) < 2, `${course.lapMetres} m`);
    assert.ok(Math.abs(course.climbMetres - 8) <= 1, `${course.climbMetres} m`);
  });

  test('a route that does not close stops the build (F3)', () => {
    const near = build(square({ apart: 9 }), 'near');
    assert.equal(near.status, 0);
    assert.deepEqual({ ...near.course.points.at(-1), d: 0 }, near.course.points[0]);
    const far = build(square({ apart: 12 }), 'far');
    assert.equal(far.status, 1);
    assert.match(far.stderr, /12 m apart/);
    assert.equal(far.course, null);
  });

  test('a small height gap is filled and a large one stops the build (F2)', () => {
    const small = build(square({ missing: gap(48) }), 'small');
    assert.equal(small.status, 0);
    const at = (d) => small.course.points.reduce((a, b) => (Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a)).z;
    assert.ok(Math.abs(at(124) - (at(112) + at(136)) / 2) < 0.1, 'the gap is not a straight line');
    const large = build(square({ missing: gap(52) }), 'large');
    assert.equal(large.status, 1);
    assert.match(large.stderr, /missing for 52 m from 100 m/);
    assert.equal(large.course, null);
  });
});

describe('the check refuses bad files', () => {
  const good = () => build(square(), 'good').course;
  const broken = {
    version: [(c) => { c.version = 2; }, /version/],
    name: [(c) => { c.name = ''; }, /name is missing/],
    attribution: [(c) => { delete c.attribution; }, /attribution is missing/],
    lap: [(c) => { c.lapMetres = '400'; }, /lapMetres/],
    climb: [(c) => { c.climbMetres = -1; }, /climbMetres/],
    points: [(c) => { c.points = []; }, /no points/],
    height: [(c) => { delete c.points[3].z; }, /lacks d, x, y or z/],
    'falling distance': [(c) => { c.points[5].d = 1; }, /does not rise at point 5/],
    'open lap': [(c) => { c.points.at(-1).z += 1; }, /does not meet the first/],
    sections: [(c) => { c.sections[0].to = 300; }, /do not cover the lap/],
  };
  for (const [what, [spoil, reason]] of Object.entries(broken)) {
    test(what, () => {
      const course = good();
      spoil(course);
      assert.match(shapeProblems(course).join('\n'), reason);
    });
  }

  test('a route or height that leaves its source', () => {
    const inputs = square();
    const course = good();
    course.points[10].y += 11;
    course.points[25].z += 6;
    const problems = sourceProblems(course, inputs).join('\n');
    assert.match(problems, /more than 10 m from the source route/);
    assert.match(problems, /more than 5 m from the source/);
  });

  test('a document without a date or licence', () => {
    const problems = documentProblems('OpenStreetMap', { route: { fetched: '2027-01-01' }, heights: { fetched: '2027-01-01' } });
    assert.ok(problems.includes('data.md does not give the map licence'));
    assert.ok(problems.includes('data.md does not give the date the map was fetched'));
  });
});
