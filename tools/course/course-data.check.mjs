// Compare the course file with its saved inputs. Run: node tools/course/course-data.check.mjs
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_FILE, buildCourse, climbOf, fillGaps, format, readInputs, sourceLine } from './build-course-data.mjs';

const DOCUMENT = resolve(fileURLToPath(import.meta.url), '../../../docs/course/data.md');
const number = (value) => typeof value === 'number' && Number.isFinite(value);
const text = (value) => typeof value === 'string' && value.trim() !== '';

/** Problems in the shape of a course file, each as one sentence. */
export function shapeProblems(course) {
  const problems = [];
  if (course.version !== 1) problems.push('version is not 1');
  for (const key of ['id', 'name', 'country', 'attribution']) if (!text(course[key])) problems.push(`${key} is missing`);
  if (!number(course.lapMetres) || course.lapMetres <= 0) problems.push('lapMetres is not a length');
  if (!number(course.climbMetres) || course.climbMetres < 0) problems.push('climbMetres is not a height');
  const points = Array.isArray(course.points) ? course.points : [];
  if (points.length < 2) return [...problems, 'there are no points'];
  if (!points.every((p) => ['d', 'x', 'y', 'z'].every((key) => number(p[key])))) return [...problems, 'a point lacks d, x, y or z'];
  if (points[0].d !== 0) problems.push('distance does not start at 0');
  if (points.at(-1).d !== course.lapMetres) problems.push('distance does not end at the lap length');
  const falls = points.findIndex((p, i) => i > 0 && p.d <= points[i - 1].d);
  if (falls > 0) problems.push(`distance does not rise at point ${falls}`);
  if (['x', 'y', 'z'].some((key) => points[0][key] !== points.at(-1)[key])) problems.push('the last point does not meet the first');
  const sections = Array.isArray(course.sections) ? course.sections : [];
  const ends = [0, ...sections.map((s) => s.to)];
  if (!sections.length || sections.some((s, i) => s.from !== ends[i] || s.to <= s.from || !text(s.name) || !text(s.file))) {
    problems.push('sections do not follow one another with a name and a file');
  }
  if (ends.at(-1) !== course.lapMetres) problems.push('sections do not cover the lap');
  return problems;
}

function toLine([x, y], line) {
  return Math.min(...line.slice(1).map(([bx, by], i) => {
    const [ax, ay] = line[i];
    const size = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = size ? Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / size)) : 0;
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
  }));
}

/** Problems when the course file is compared with the inputs it should come from. */
export function sourceProblems(course, { route, heights }) {
  const problems = [];
  const { line, length } = sourceLine(route);
  const off = course.points.find((p) => toLine([p.x, p.y], line) > 10);
  if (off) problems.push(`the point at ${off.d} m is more than 10 m from the source route`);
  if (Math.abs(course.lapMetres - length) > length * 0.01) problems.push('the lap length differs from the source by more than 1 %');
  const source = fillGaps(heights.heights, heights.stepMetres);
  for (let d = 0; d < course.lapMetres; d += 50) {
    const point = course.points.reduce((a, b) => (Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a));
    const height = source[Math.round(point.d / heights.stepMetres) % source.length];
    if (Math.abs(height - point.z) > 5) problems.push(`the height at ${d} m is more than 5 m from the source`);
  }
  if (Math.abs(course.climbMetres - climbOf(course.points.map((p) => p.z))) > 1) problems.push('the climb does not match the heights');
  return problems;
}

/** Problems in the document that says where the data comes from. */
export function documentProblems(document, { route, heights }) {
  const wanted = {
    'the map source': 'OpenStreetMap', 'the map licence': 'ODbL', 'the elevation source': 'swissALTI3D', 'the elevation licence': 'swisstopo',
    'the date the map was fetched': route.fetched, 'the date the heights were fetched': heights.fetched,
    'the script that builds the file': 'build-course-data.mjs', 'the script that fetches the route': 'fetch-route.py',
    'the script that fetches the terrain': 'fetch-terrain.py', 'the smoothing': '## Smoothing',
  };
  return Object.entries(wanted).filter(([, words]) => !document.includes(words)).map(([what]) => `data.md does not give ${what}`);
}

export function checkCourseData() {
  const inputs = readInputs();
  const file = readFileSync(COURSE_FILE, 'utf8');
  const course = JSON.parse(file);
  const problems = [...shapeProblems(course), ...sourceProblems(course, inputs), ...documentProblems(readFileSync(DOCUMENT, 'utf8'), inputs)];
  if (format(buildCourse(inputs)) !== file) problems.push(`${join('course', 'course.json')} is not what the script makes from its inputs`);
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = checkCourseData();
  console.log(problems.length ? problems.join('\n') : 'The course data is complete.');
  process.exitCode = problems.length ? 1 : 0;
}
