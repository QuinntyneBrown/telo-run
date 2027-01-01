// Build the course file from the saved route and heights. It never uses the network.
// Run: node tools/course/build-course-data.mjs [inputs folder] [output file]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_INPUTS = join(HERE, 'inputs');
export const COURSE_FILE = resolve(HERE, '../../frontend/projects/world/assets/course/course.json');

const STEP = 4; // metres between points, at most
const CLOSE_WITHIN = 10; // metres the two ends may be apart
const GAP_WITHIN = 50; // metres of missing heights that may be filled
const SMOOTH = 8; // metres, the spread of the height smoothing
const CLIMB_FROM = 2; // metres of rise or fall before it counts

/** Swiss LV95 metres from longitude and latitude, by swisstopo's published approximate formulas. */
export function toLv95([lon, lat]) {
  const p = (lat * 3600 - 169028.66) / 10000;
  const l = (lon * 3600 - 26782.5) / 10000;
  return [
    2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3,
    1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3,
  ];
}

const between = (a, b, t) => a + (b - a) * t;
const round = (value, places) => Number(value.toFixed(places)) + 0;

/** The source line in metres east and north of its first point, closed, with the distance at each node. */
export function sourceLine(route) {
  const grid = route.points.map(toLv95);
  const line = grid.map(([e, n]) => [e - grid[0][0], n - grid[0][1]]);
  const apart = Math.hypot(...line.at(-1));
  if (apart > CLOSE_WITHIN) {
    throw new Error(`The route does not close: its ends are ${Math.round(apart)} m apart, and ${CLOSE_WITHIN} m is the most allowed`);
  }
  if (apart > 0.01) line.push([0, 0]);
  else line[line.length - 1] = [0, 0];
  const at = [0];
  for (let i = 1; i < line.length; i++) {
    at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  return { line, at, length: at.at(-1) };
}

/** Fill missing heights from their neighbours, up to 50 m. */
export function fillGaps(heights, step) {
  const known = heights.map((h, i) => (h === null ? -1 : i)).filter((i) => i >= 0);
  if (known.length === 0) throw new Error('There are no heights');
  const filled = [...heights];
  const count = heights.length;
  known.forEach((from, k) => {
    const to = known[k + 1] ?? known[0] + count;
    const gap = (to - from) * step;
    if (to - from > 1 && gap > GAP_WITHIN) {
      throw new Error(`Heights are missing for ${gap} m from ${from * step} m, and ${GAP_WITHIN} m is the most that is filled`);
    }
    for (let i = from + 1; i < to; i++) {
      filled[i % count] = between(heights[from], heights[to % count], (i - from) / (to - from));
    }
  });
  return filled;
}

/** Weighted mean round the lap, so the line has no step where it closes. */
function smooth(heights, step) {
  const reach = Math.ceil((3 * SMOOTH) / step);
  const weights = Array.from({ length: 2 * reach + 1 }, (_, i) => Math.exp(-0.5 * (((i - reach) * step) / SMOOTH) ** 2));
  const total = weights.reduce((a, b) => a + b);
  return heights.map((_, i) =>
    weights.reduce((sum, w, k) => sum + w * heights[(i + k - reach + heights.length) % heights.length], 0) / total);
}

/** Total rise. Wobbles smaller than 2 m do not count. */
export function climbOf(heights) {
  let low = heights[0];
  let high = heights[0];
  let climb = 0;
  let rising = false;
  for (const z of heights) {
    if (rising) {
      if (z > high) high = z;
      else if (high - z >= CLIMB_FROM) { climb += high - low; low = z; rising = false; }
    } else if (z < low) low = z;
    else if (z - low >= CLIMB_FROM) { high = z; rising = true; }
  }
  return rising ? climb + high - low : climb;
}

export function buildCourse({ route, heights, place }) {
  const { line, at, length } = sourceLine(route);
  const count = Math.ceil(length / STEP);
  const step = length / count;
  const raw = fillGaps(heights.heights, heights.stepMetres);
  const points = [];
  let node = 0;
  for (let i = 0; i < count; i++) {
    const d = i * step;
    while (at[node + 1] <= d) node++;
    const t = (d - at[node]) / (at[node + 1] - at[node]);
    const h = (d / length) * (length / heights.stepMetres);
    const k = Math.floor(h);
    const next = (k + 1) * heights.stepMetres >= length ? 0 : k + 1;
    const span = next === 0 ? length / heights.stepMetres - k : 1;
    points.push({
      d, x: between(line[node][0], line[node + 1][0], t), y: between(line[node][1], line[node + 1][1], t),
      z: between(raw[k % raw.length], raw[next % raw.length], (h - k) / span),
    });
  }
  const level = smooth(points.map((p) => p.z), step);
  points.forEach((p, i) => { p.z = level[i]; });
  points.push({ ...points[0], d: length });
  const lapMetres = round(length, 2);
  let from = 0;
  const sections = place.sections.map(({ to, name, file }) => {
    const section = { from, to: to ?? lapMetres, name, file };
    from = section.to;
    return section;
  });
  return {
    version: 1, id: place.id, name: place.name, country: place.country, lapMetres,
    climbMetres: Math.round(climbOf(points.map((p) => p.z))),
    points: points.map((p) => ({ d: round(p.d, 2), x: round(p.x, 2), y: round(p.y, 2), z: round(p.z, 2) })),
    sections, attribution: place.attribution,
  };
}

export const readInputs = (folder = DEFAULT_INPUTS) => Object.fromEntries(
  ['route', 'heights', 'place'].map((name) => [name, JSON.parse(readFileSync(join(folder, `${name}.json`), 'utf8'))]));

/** One point on each line, laid out as the app's formatter wants it. */
export function format(course) {
  const row = (item) => `{ ${Object.entries(item).map(([key, value]) => `"${key}": ${JSON.stringify(value)}`).join(', ')} }`;
  const lines = Object.entries(course).map(([key, value]) =>
    `  "${key}": ${Array.isArray(value) ? `[\n${value.map((item) => `    ${row(item)}`).join(',\n')}\n  ]` : JSON.stringify(value)}`);
  return `{\n${lines.join(',\n')}\n}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [inputs = DEFAULT_INPUTS, output = COURSE_FILE] = process.argv.slice(2);
  try {
    const course = buildCourse(readInputs(inputs));
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, format(course));
    console.log(`${course.name}: ${course.lapMetres} m, ${course.climbMetres} m of climb, ${course.points.length} points`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
