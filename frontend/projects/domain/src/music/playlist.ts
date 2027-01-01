export interface PlaylistEntry {
  id: string;
  videoId: string;
  name: string;
  unavailable: boolean;
}

export const maxEntries = 200;
export const longestName = 80;

type Entries = readonly PlaylistEntry[];

export type AddResult =
  | { kind: 'added'; entry: PlaylistEntry; entries: PlaylistEntry[] }
  | { kind: 'alreadyThere'; entry: PlaylistEntry }
  | { kind: 'full' };

export interface RemovedEntry {
  entry: PlaylistEntry;
  index: number;
  entries: PlaylistEntry[];
}

/** The two entries of a new runner, as in ride-one. */
export const firstEntries = (): PlaylistEntry[] => [
  { id: 'first-1', videoId: 'xfgZRgPkoME', name: 'Default video', unavailable: false },
  { id: 'first-2', videoId: 'uxzgYztkaB4', name: 'Video 2', unavailable: false },
];

function nextName(entries: Entries): string {
  const taken = new Set(entries.map((entry) => entry.name));
  let number = entries.length + 1;
  while (taken.has(`Video ${number}`)) number++;
  return `Video ${number}`;
}

/** The caller gives the new entry's id, so the rules stay free of chance. */
export function addEntry(entries: Entries, videoId: string, name: string, id: string): AddResult {
  const existing = entries.find((entry) => entry.videoId === videoId);
  if (existing) return { kind: 'alreadyThere', entry: existing };
  if (entries.length >= maxEntries) return { kind: 'full' };
  const typed = name.trim().slice(0, longestName);
  const entry = { id, videoId, name: typed || nextName(entries), unavailable: false };
  return { kind: 'added', entry, entries: [...entries, entry] };
}

export function renameEntry(
  entries: Entries,
  id: string,
  name: string,
): PlaylistEntry[] | undefined {
  const typed = name.trim();
  if (!typed || typed.length > longestName) return undefined;
  return entries.map((entry) => (entry.id === id ? { ...entry, name: typed } : entry));
}

export function moveEntry(entries: Entries, id: string, by: number): PlaylistEntry[] {
  const list = [...entries];
  const from = list.findIndex((entry) => entry.id === id);
  if (from < 0) return list;
  const to = Math.max(0, Math.min(list.length - 1, from + by));
  const [moved] = list.splice(from, 1);
  if (moved) list.splice(to, 0, moved);
  return list;
}

export function removeEntry(entries: Entries, id: string): RemovedEntry | undefined {
  const index = entries.findIndex((entry) => entry.id === id);
  const entry = entries[index];
  if (!entry) return undefined;
  return { entry, index, entries: entries.filter((other) => other.id !== id) };
}

export function restoreEntry(entries: Entries, removed: RemovedEntry): PlaylistEntry[] {
  const list = [...entries];
  list.splice(removed.index, 0, removed.entry);
  return list;
}
