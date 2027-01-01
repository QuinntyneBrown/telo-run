// Check that the course was chosen by comparison, and that the chosen route climbs, descends and has mountains.
// Run: node tools/course/course-choice.check.mjs
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_FILE } from './build-course-data.mjs';

const DOCS = resolve(fileURLToPath(import.meta.url), '../../../docs/course');
export const CRITERIA = ['beauty', 'variety', 'water', 'vegetation', 'light', 'pathSurface', 'landmarks', 'references', 'mapData', 'feasibility'];
const text = (value) => typeof value === 'string' && value.trim() !== '';
const address = (value) => text(value) && /^https:\/\/\S+$/.test(value);

export const total = (place) => CRITERIA.reduce((sum, key) => sum + (place.scores?.[key]?.score ?? 0), 0);

/** Problems in the comparison of places. */
export function comparisonProblems({ places = [], choice = {}, nextBest = [] }) {
  const problems = [];
  if (places.length < 10) problems.push(`${places.length} places are compared, and 10 are needed`);
  const continents = new Set(places.map((p) => p.continent).filter(text));
  if (continents.size < 4) problems.push(`the places are on ${continents.size} continents, and 4 are needed`);
  if (new Set(places.map((p) => p.id)).size !== places.length) problems.push('a place is listed twice');
  for (const place of places) {
    for (const key of CRITERIA) {
      const { score, reason, source } = place.scores?.[key] ?? {};
      if (!Number.isInteger(score) || score < 1 || score > 5) problems.push(`${place.name}: ${key} has no score from 1 to 5`);
      if (!text(reason)) problems.push(`${place.name}: ${key} has no reason`);
      if (!address(source)) problems.push(`${place.name}: ${key} has no source address`);
    }
  }
  const chosen = places.find((p) => p.id === choice.place);
  if (!chosen) problems.push('the choice is not one of the places');
  else if (chosen.ruledOut) problems.push('the choice was ruled out');
  for (const key of ['route', 'direction', 'season', 'timeOfDay']) if (!text(choice[key])) problems.push(`the choice has no ${key}`);
  const ranked = places.filter((p) => !p.ruledOut && p !== chosen).sort((a, b) => total(b) - total(a));
  if (nextBest.length !== 2 || nextBest.some((id) => !ranked.some((p) => p.id === id && total(p) >= total(ranked[1])))) {
    problems.push('the two next best are not the two highest scores left');
  }
  return problems;
}

/** The largest single rise in a list of heights. Read backwards, it is the largest descent. */
function largestRise(heights) {
  let low = Infinity;
  return heights.reduce((best, z) => { low = Math.min(low, z); return Math.max(best, z - low); }, 0);
}

/** Problems with the route: each 5 km must climb and descend 30 m, and half of its sections must show mountains. */
export function routeProblems(course, sections) {
  const problems = [];
  const lap = course.points.slice(0, -1);
  const round = [0, 1, 2, 3, 4, 5].flatMap((n) => lap.map((p) => ({ d: p.d + n * course.lapMetres, z: p.z })));
  for (let from = 0; from < course.lapMetres; from += 100) {
    const heights = round.filter((p) => p.d >= from && p.d <= from + 5000).map((p) => p.z);
    if (largestRise(heights) < 30) problems.push(`no climb of 30 m in the 5 km from ${from} m`);
    if (largestRise(heights.reverse()) < 30) problems.push(`no descent of 30 m in the 5 km from ${from} m`);
  }
  const count = Math.ceil(course.lapMetres / 500);
  const seen = new Set(sections.filter((s) => s.mountains.length > 0 && s.section >= 1 && s.section <= count).map((s) => s.section)).size;
  if (sections.length !== count) problems.push(`views are given for ${sections.length} of ${count} sections`);
  if (seen * 2 < count) problems.push(`mountains are in view from ${seen} of ${count} sections`);
  return problems;
}

/** Problems in the document, which a person must be able to read without the scores file. */
export function documentProblems(document, scores) {
  const problems = scores.places.filter((p) => !document.includes(p.name)).map((p) => `choice.md does not name ${p.name}`);
  for (const heading of ['## The choice', '## The comparison', '## Views in order']) if (!document.includes(heading)) problems.push(`choice.md has no "${heading}"`);
  for (const place of scores.places) {
    const row = document.split('\n').find((line) => line.startsWith('|') && line.includes(place.name));
    const given = row?.split('|').map((cell) => cell.replaceAll('*', '').trim()).filter((cell) => /^\d+$/.test(cell)).map(Number) ?? [];
    const wanted = [...CRITERIA.map((key) => place.scores[key].score), total(place)];
    if (row && given.join() !== wanted.join()) problems.push(`choice.md gives other scores for ${place.name}`);
  }
  return problems;
}

export function checkCourseChoice() {
  const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const scores = json(resolve(DOCS, 'scores.json'));
  return [...comparisonProblems(scores), ...routeProblems(json(COURSE_FILE), json(resolve(DOCS, 'views.json')).sections),
    ...documentProblems(readFileSync(resolve(DOCS, 'choice.md'), 'utf8'), scores)];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = checkCourseChoice();
  console.log(problems.length ? problems.join('\n') : 'The choice of course is complete.');
  process.exitCode = problems.length ? 1 : 0;
}
