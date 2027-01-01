import type { PlaylistEntry } from '../music/playlist';
import type { WeightEntry } from '../progress/weight';
import {
  asRecord,
  checkEntry,
  checkProfile,
  checkRows,
  checkRun,
  checkWeight,
  readSettings,
  type Checker,
} from './record-checks';
import {
  POINT_FIELDS,
  type PointRow,
  type Profile,
  type Settings,
  type StoredRun,
} from './records';

export interface ExportData {
  profile: Profile | null;
  weights: WeightEntry[];
  runs: (StoredRun & { rows: PointRow[] })[];
  playlist: PlaylistEntry[];
  settings: Settings;
}

export interface ExportStamp {
  exportedAt: string;
  exportId: string;
}

export interface ExportedFile {
  name: string;
  text: string;
}

export type RefusedReason = 'damaged' | 'tooNew' | 'notTeloRun' | 'outOfRange' | 'partMissing';

export type ImportCheck =
  | { kind: 'ok'; data: ExportData; counts: { runs: number; weights: number } }
  | { kind: 'refused'; reason: RefusedReason; detail: string };

const FORMAT = 'telo-run';
const VERSION = 1;
const PART_LIMIT = 100_000_000;
const LARGEST_PART = 200_000_000;

const runText = ({ rows, ...run }: ExportData['runs'][number]): string =>
  JSON.stringify({ ...run, points: { fields: POINT_FIELDS, rows } });

/** One file, or numbered parts when it would pass the limit. A run is never cut in two. */
export function exportTexts(
  data: ExportData,
  stamp: ExportStamp,
  limit = PART_LIMIT,
): ExportedFile[] {
  const groups: string[][] = [[]];
  let size = 0;
  for (const run of data.runs) {
    const text = runText(run);
    let group = groups[groups.length - 1] as string[];
    if (group.length > 0 && size + text.length > limit) {
      groups.push((group = []));
      size = 0;
    }
    group.push(text);
    size += text.length + 1;
  }
  const parts = groups.length;
  return groups.map((runs, index) => {
    const head = JSON.stringify({
      format: FORMAT,
      version: VERSION,
      ...stamp,
      part: index + 1,
      parts,
      ...(index === 0 && {
        profile: data.profile,
        weights: data.weights,
        playlist: data.playlist,
        settings: data.settings,
      }),
    });
    const number = parts > 1 ? `-${index + 1}-of-${parts}` : '';
    return {
      name: `${FORMAT}-${stamp.exportedAt.slice(0, 10)}${number}.json`,
      text: `${head.slice(0, -1)},"runs":[${runs.join(',')}]}`,
    };
  });
}

class Refused {
  constructor(
    readonly reason: RefusedReason,
    readonly detail: string,
  ) {}
}

const damaged = (): Refused => new Refused('damaged', 'The file is damaged.');

function parsePart(text: string): Record<string, unknown> {
  if (text.length > LARGEST_PART) throw new Refused('damaged', 'The file is too large.');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw damaged();
  }
  const found = asRecord(json);
  if (found?.['format'] !== FORMAT)
    throw new Refused('notTeloRun', 'This is not a Telo Run export.');
  const version = found['version'];
  if (typeof version === 'number' && version > VERSION)
    throw new Refused('tooNew', 'This file is from a newer version of Telo Run.');
  if (version !== VERSION || !Array.isArray(found['runs'])) throw damaged();
  return found;
}

function each<T>(name: string, values: unknown, check: Checker<T>): T[] {
  if (!Array.isArray(values)) throw damaged();
  return values.map((value, index) => {
    const item = check(value);
    if (item === undefined)
      throw new Refused(
        'outOfRange',
        `${name} ${index + 1} is not a ${name.toLowerCase()} this app can read.`,
      );
    return item;
  });
}

const checkExportedRun: Checker<ExportData['runs'][number]> = (value) => {
  const run = checkRun(value);
  const rows = checkRows(asRecord(asRecord(value)?.['points'])?.['rows']);
  return run && rows ? { ...run, rows } : undefined;
};

function assemble(texts: readonly string[]): ExportData {
  const parts = texts.map(parsePart).sort((a, b) => Number(a['part']) - Number(b['part']));
  const first = parts[0];
  if (!first) throw damaged();
  const complete =
    parts.length === first['parts'] &&
    parts.every(
      (part, index) => part['exportId'] === first['exportId'] && part['part'] === index + 1,
    );
  if (!complete)
    throw new Refused('partMissing', 'Choose every numbered part of the export together.');
  const profile = first['profile'] === null ? null : checkProfile(first['profile']);
  if (profile === undefined) throw new Refused('outOfRange', 'The profile is not valid.');
  return {
    profile,
    weights: each('Weight', first['weights'], checkWeight),
    playlist: each('Entry', first['playlist'], checkEntry),
    settings: readSettings(first['settings']),
    runs: each(
      'Run',
      parts.flatMap((part) => part['runs']),
      checkExportedRun,
    ),
  };
}

/** Reads all the parts of one export. It gives all the data or a reason, and never partial data. */
export function readExport(texts: readonly string[]): ImportCheck {
  try {
    const data = assemble(texts);
    return { kind: 'ok', data, counts: { runs: data.runs.length, weights: data.weights.length } };
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    return { kind: 'refused', reason: error.reason, detail: error.detail };
  }
}

export interface Kept {
  runIds: readonly string[];
  weights: readonly WeightEntry[];
  playlist: readonly PlaylistEntry[];
}

/** What a merge would add, and the weight dates the runner has to choose between. */
export function planImport(kept: Kept, file: ExportData) {
  const ids = new Set(kept.runIds);
  const weights = new Map(kept.weights.map((weight) => [weight.date, weight.kg]));
  const videos = new Set(kept.playlist.map((entry) => entry.videoId));
  return {
    newRuns: file.runs.filter((run) => !ids.has(run.id)),
    newWeights: file.weights.filter((weight) => !weights.has(weight.date)),
    clashingDates: file.weights
      .filter((weight) => weights.has(weight.date) && weights.get(weight.date) !== weight.kg)
      .map((weight) => weight.date),
    newEntries: file.playlist.filter((entry) => !videos.has(entry.videoId)),
  };
}
