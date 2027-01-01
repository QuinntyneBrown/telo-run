// Check the reference set: its size, its cover of the route, its licences and its files.
// Run: node tools/course/references.check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_FILE } from './build-course-data.mjs';

const FOLDER = resolve(fileURLToPath(import.meta.url), '../../../docs/course/references');
export const GROUPS = ['terrain', 'vegetation', 'water', 'sky', 'light', 'surface', 'landmarks', 'details'];
/** What a section shows, or says that it lacks. */
const PLACES = ['water', 'sky', 'landmarks'];
const text = (value) => typeof value === 'string' && value.trim() !== '';
const address = (value) => text(value) && /^https?:\/\/\S+$/.test(value);
const day = (value) => text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const ours = (name = '') => name === 'Public domain' || /^CC0( 1\.0)?$/.test(name) || /^CC BY(-SA)? \d\.\d( [A-Z]{2})?$/.test(name);
const credited = (name = '') => name.startsWith('CC BY');

const apart = (a, b) => { const turn = Math.abs(a - b) % 360; return Math.min(turn, 360 - turn); };
const twoSides = (directions) => directions.some((a) => directions.some((b) => apart(a, b) >= 45));

/** Problems in single entries and in the whole set. */
export function setProblems({ references = [] }, count) {
  const problems = [];
  if (references.length < 100) problems.push(`${references.length} images are listed, and 100 are needed`);
  for (const group of GROUPS) {
    const size = references.filter((r) => r.groups?.includes(group)).length;
    if (size < 5) problems.push(`${group} has ${size} images, and 5 are needed`);
  }
  const morning = references.filter((r) => r.atChosenTime === true).length;
  if (morning < 20) problems.push(`${morning} images show the chosen time of day, and 20 are needed`);
  const ids = new Set();
  const pictures = new Set();
  for (const r of references) {
    const who = r.id || 'an entry without an id';
    if (ids.has(r.id)) problems.push(`${who} is listed twice`);
    ids.add(r.id);
    if (pictures.has(r.url)) problems.push(`${who} repeats the address of another entry`);
    pictures.add(r.url);
    if (!address(r.url)) problems.push(`${who} has no source address`);
    if (!text(r.author)) problems.push(`${who} has no author`);
    if (!text(r.licence?.name)) problems.push(`${who} has no licence name`);
    if (!address(r.licence?.url)) problems.push(`${who} has no licence address`);
    if (!day(r.seenOn)) problems.push(`${who} has no date it was seen`);
    if (!Number.isInteger(r.section) || r.section < 1 || r.section > count) problems.push(`${who} has no section of the route`);
    if (!r.groups?.length || r.groups.some((g) => !GROUPS.includes(g))) problems.push(`${who} has no group, or an unknown one`);
    if (typeof r.atChosenTime !== 'boolean') problems.push(`${who} does not say whether it shows the chosen time`);
    if (r.direction === null ? r.directionFrom !== 'none' : !(r.direction >= 0 && r.direction < 360) || !['stated', 'estimated'].includes(r.directionFrom)) {
      problems.push(`${who} does not say its direction and where that comes from`);
    }
  }
  return problems;
}

/** Problems with the cover of the route, section by section. An absence with a reason explains each. */
export function sectionProblems({ references = [], absences = [] }, count) {
  const problems = [];
  const excused = (section, what) => absences.some((a) => a.section === section && a.what === what && text(a.reason));
  for (const a of absences) {
    if (!text(a.reason) || ![...PLACES, 'images', 'directions'].includes(a.what)) problems.push(`the absence in section ${a.section} has no reason or an unknown kind`);
  }
  for (let section = 1; section <= count; section++) {
    const here = references.filter((r) => r.section === section);
    if (here.length < 3 && !excused(section, 'images')) problems.push(`section ${section} has ${here.length} images, and 3 are needed`);
    if (!twoSides(here.map((r) => r.direction).filter((d) => typeof d === 'number')) && !excused(section, 'directions')) {
      problems.push(`section ${section} is not seen from two directions`);
    }
    for (const what of PLACES) {
      if (!here.some((r) => r.groups.includes(what)) && !excused(section, what)) problems.push(`section ${section} shows no ${what} and does not say so`);
    }
  }
  return problems;
}

/** Problems between the entries and the image files. */
export function fileProblems({ references = [] }, files) {
  const problems = [];
  const listed = new Map(references.filter((r) => r.file).map((r) => [r.file, r]));
  for (const [file, r] of listed) {
    if (!files.includes(file)) problems.push(`${r.id} names ${file}, which is not there`);
    if (!ours(r.licence?.name)) problems.push(`${r.id} has a file under ${r.licence?.name}, which may only be linked`);
    if (credited(r.licence?.name) && !text(r.attribution)) problems.push(`${r.id} has a file without its attribution`);
  }
  for (const file of files) if (!listed.has(file)) problems.push(`${file} has no entry`);
  return problems;
}

/** Sections that fall short and say why. They are not failures of the check, but L2-050 AC2 is not met there. */
export const shortSections = ({ absences = [] }) =>
  [...new Set(absences.filter((a) => ['images', 'directions'].includes(a.what)).map((a) => a.section))].sort((a, b) => a - b);

function load() {
  const manifest = JSON.parse(readFileSync(join(FOLDER, 'manifest.json'), 'utf8'));
  const images = join(FOLDER, 'images');
  const files = existsSync(images) ? readdirSync(images).filter((name) => !name.startsWith('.')) : [];
  const count = Math.ceil(JSON.parse(readFileSync(COURSE_FILE, 'utf8')).lapMetres / 500);
  return { manifest, files, count };
}

export function checkReferences() {
  const { manifest, files, count } = load();
  return [...setProblems(manifest, count), ...sectionProblems(manifest, count), ...fileProblems(manifest, files)];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = checkReferences();
  console.log(problems.length ? problems.join('\n') : 'The reference set passes.');
  const short = shortSections(load().manifest);
  if (short.length) console.log(`Short of 3 images or 2 directions, with a reason given: sections ${short.join(', ')}.`);
  process.exitCode = problems.length ? 1 : 0;
}
