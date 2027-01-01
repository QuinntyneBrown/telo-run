import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { CRITERIA, checkCourseChoice, comparisonProblems, documentProblems, routeProblems } from '../course-choice.check.mjs';

const CONTINENTS = ['Europe', 'Asia', 'Africa', 'Oceania'];
const score = (value) => ({ score: value, reason: 'Because', source: 'https://example.org/' });

/** Ten places on four continents; the first scores highest. */
function comparison() {
  const places = Array.from({ length: 10 }, (_, i) => ({
    id: `p${i}`, name: `Place ${i}.`, continent: CONTINENTS[i % 4], ruledOut: null,
    scores: Object.fromEntries(CRITERIA.map((key, k) => [key, score(k < 10 - i ? 4 : 3)])),
  }));
  return { places, choice: { place: 'p0', route: 'Loop', direction: 'Clockwise', season: 'July', timeOfDay: 'Morning' }, nextBest: ['p1', 'p2'] };
}

/** A 10 km lap that swings up and down by `swing` metres every 2.5 km. */
function lap(swing) {
  const points = Array.from({ length: 501 }, (_, i) => ({ d: i * 20, z: 2000 + (swing / 2) * Math.sin((i * 20 * 2 * Math.PI) / 2500) }));
  return { lapMetres: 10000, points };
}
const sections = (seen) => Array.from({ length: 20 }, (_, i) => ({ section: i + 1, mountains: i < seen ? [{ name: 'Peak' }] : [] }));

test('the real choice is complete (L2-049 AC1, AC2, AC5)', () => {
  assert.deepEqual(checkCourseChoice(), []);
});

describe('ten places are compared fairly', () => {
  test('a good example passes', () => assert.deepEqual(comparisonProblems(comparison()), []));
  const broken = {
    'nine places': [(c) => c.places.pop(), /9 places/],
    'three continents': [(c) => c.places.forEach((p) => { if (p.continent === 'Asia') p.continent = 'Europe'; }), /3 continents/],
    'a place twice': [(c) => { c.places[9].id = 'p8'; }, /listed twice/],
    'a missing criterion': [(c) => { delete c.places[3].scores.light; }, /Place 3\.: light has no score/],
    'a score of 6': [(c) => { c.places[3].scores.water.score = 6; }, /water has no score from 1 to 5/],
    'no reason': [(c) => { c.places[3].scores.water.reason = ' '; }, /water has no reason/],
    'no source': [(c) => { c.places[3].scores.water.source = 'a friend'; }, /water has no source/],
    'an unknown choice': [(c) => { c.choice.place = 'elsewhere'; }, /not one of the places/],
    'a choice that was ruled out': [(c) => { c.places[0].ruledOut = 'No climb'; }, /was ruled out/],
    'no time of day': [(c) => { c.choice.timeOfDay = ''; }, /no timeOfDay/],
    'the wrong next best': [(c) => { c.nextBest = ['p1', 'p7']; }, /two highest scores left/],
  };
  for (const [what, [spoil, reason]] of Object.entries(broken)) {
    test(what, () => {
      const example = comparison();
      spoil(example);
      assert.match(comparisonProblems(example).join('\n'), reason);
    });
  }
});

describe('the route climbs, descends and has mountains', () => {
  test('a good example passes', () => assert.deepEqual(routeProblems(lap(40), sections(10)), []));
  test('a gentle route fails', () => {
    const problems = routeProblems(lap(25), sections(10)).join('\n');
    assert.match(problems, /no climb of 30 m/);
    assert.match(problems, /no descent of 30 m/);
  });
  test('a route that only climbs for 5 km fails', () => {
    const points = Array.from({ length: 501 }, (_, i) => ({ d: i * 20, z: 2000 + (i <= 250 ? i : 500 - i) }));
    assert.match(routeProblems({ lapMetres: 10000, points }, sections(20)).join('\n'), /no descent of 30 m in the 5 km from 0 m/);
  });
  test('mountains in view from too few sections fail', () => {
    assert.match(routeProblems(lap(40), sections(9)).join('\n'), /from 9 of 20 sections/);
  });
  test('a section without views is named', () => {
    assert.match(routeProblems(lap(40), sections(20).slice(1)).join('\n'), /19 of 20 sections/);
  });
});

test('a document that leaves out a place or changes a score fails', () => {
  const example = comparison();
  const row = (p) => `| ${p.name} | ${CRITERIA.map((key) => p.scores[key].score).join(' | ')} | ${CRITERIA.reduce((s, key) => s + p.scores[key].score, 0)} |`;
  const good = ['## The choice', '## The comparison', '## Views in order', ...example.places.map(row)].join('\n');
  assert.deepEqual(documentProblems(good, example), []);
  assert.match(documentProblems(good.replace('Place 4.', 'Elsewhere'), example).join(), /does not name Place 4/);
  assert.match(documentProblems(good.replace('| 40 |', '| 41 |'), example).join(), /other scores for Place 0/);
});
