// Milestone 2, feature 4 "Note and timing editing": pure edits of one entry.
// Spec: docs/milestones/02-editor/04-note-and-timing-editing.md
// The rules are ported from the old KalimbaPrintSong.vue, quirks included.
// Milestone 2, feature 8 "Bars, repeats, row breaks and sections" added the flag edits.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
import type { Entry, NoteName, NoteTime, Song } from '../music/types';
import type { PrintSize } from '../print/page-sizes';

export interface TimeOption {
  readonly value: NoteTime;
  readonly label: string;
}

/** The old editor's time buttons, in order. */
export const TIME_OPTIONS: readonly TimeOption[] = [
  { value: 'full', label: '𝅝' },
  { value: 'half', label: '𝅗𝅥' },
  { value: 'dottedHalf', label: '𝅗𝅥.' },
  { value: 'fourth', label: '♩' },
  { value: 'dottedFourth', label: '♩.' },
  { value: 'eighth', label: '♪' },
  { value: 'dottedEighth', label: '♪.' },
  { value: 'sixteenth', label: '♬' },
  { value: 'halfRest', label: '𝅗𝅥r' },
  { value: 'dottedHalfRest', label: '𝅗𝅥.r' },
  { value: 'fourthRest', label: '♩r' },
  { value: 'dottedFourthRest', label: '♩.r' },
  { value: 'eighthRest', label: '♪r' },
];

// The rest form of a time; `full`, `dottedEighth` and `sixteenth` have none.
const REST_TIME: Partial<Record<NoteTime, NoteTime>> = {
  half: 'halfRest',
  dottedHalf: 'dottedHalfRest',
  fourth: 'fourthRest',
  dottedFourth: 'dottedFourthRest',
  eighth: 'eighthRest',
  halfRest: 'halfRest',
  dottedHalfRest: 'dottedHalfRest',
  fourthRest: 'fourthRest',
  dottedFourthRest: 'dottedFourthRest',
  eighthRest: 'eighthRest',
};

// The note form of a rest time.
const NOTE_TIME: Partial<Record<NoteTime, NoteTime>> = {
  halfRest: 'half',
  dottedHalfRest: 'dottedHalf',
  fourthRest: 'fourth',
  dottedFourthRest: 'dottedFourth',
  eighthRest: 'eighth',
};

const NOTE_COLORS: Record<string, string> = {
  c: 'rgba(209, 66, 92, 1)',
  d: 'rgba(233, 153, 80, 1)',
  e: 'rgba(234, 218, 82, 1)',
  f: 'rgba(159, 197, 77, 1)',
  g: 'rgba(59, 128, 110, 1)',
  a: 'rgba(86, 57, 196, 1)',
  b: 'rgba(217, 97, 175, 1)',
};

/** The entry's current time: its first note's, or `fourth`. */
export function entryTime(entry: Entry): NoteTime {
  return entry.notes[0]?.time ?? 'fourth';
}

export function hasNote(entry: Entry, note: NoteName): boolean {
  return entry.notes.some((n) => n.note === note);
}

/** Adds or removes a tine, as the old `toggleEditNote`. */
export function toggleNote(entry: Entry, note: NoteName): Entry {
  const time = entryTime(entry);
  const played = entry.notes.filter((n) => n.note !== 'rest');
  const notes = played.some((n) => n.note === note)
    ? played.filter((n) => n.note !== note)
    : [...played, { note, time: NOTE_TIME[time] ?? time }];
  if (notes.length === 0) notes.push({ note: 'rest', time: REST_TIME[time] ?? 'fourthRest' });
  return { ...entry, notes };
}

/** Sets `time` on every note of the entry, as the old `setEditTime`. */
export function setEntryTime(entry: Entry, time: NoteTime): Entry {
  return { ...entry, notes: entry.notes.map((n) => ({ ...n, time })) };
}

/** `song` with `entries[index]` changed; `song` itself when there is no such entry. */
export function replaceEntry(song: Song, index: number, change: (entry: Entry) => Entry): Song {
  if (!Number.isInteger(index) || index < 0 || index >= song.entries.length) return song;
  return { ...song, entries: song.entries.map((e, i) => (i === index ? change(e) : e)) };
}

/** The old `getNoteColor`. */
export function tineColor(note: string): string {
  return NOTE_COLORS[note.replace(/[0-9]/g, '')] ?? '#888';
}

/** The on/off flags of an entry that the panel toggles directly. */
export type EntryFlag = 'endsBar' | 'startsRepeat' | 'endsRepeat' | 'hidden';

/** A copy of the entry without `keys`: an unset key is left out, never set to `undefined`. */
function omit(
  entry: Entry,
  ...keys: (EntryFlag | 'forcedRowStart' | 'sectionStart' | 'sectionLabel')[]
): Entry {
  const copy = { ...entry };
  for (const key of keys) delete copy[key];
  return copy;
}

/** Sets `flag` to `true`, or removes the key when it was truthy (old `toggleFlag`). */
export function toggleFlag(entry: Entry, flag: EntryFlag): Entry {
  return entry[flag] ? omit(entry, flag) : { ...entry, [flag]: true };
}

/** The entry starts a row at `size`. */
export function hasForcedRowStart(entry: Entry, size: PrintSize): boolean {
  return !!entry.forcedRowStart?.includes(size);
}

/** Adds `size` to the end of `forcedRowStart` or removes it; an emptied list removes the key. */
export function toggleForcedRowStart(entry: Entry, size: PrintSize): Entry {
  const sizes = entry.forcedRowStart ?? [];
  const next = hasForcedRowStart(entry, size) ? sizes.filter((s) => s !== size) : [...sizes, size];
  return next.length ? { ...entry, forcedRowStart: next } : omit(entry, 'forcedRowStart');
}

/** Sets `sectionStart: true`, or removes both `sectionStart` and `sectionLabel`. */
export function toggleSectionStart(entry: Entry): Entry {
  return entry.sectionStart
    ? omit(entry, 'sectionStart', 'sectionLabel')
    : { ...entry, sectionStart: true };
}

/** Sets `sectionLabel` as typed; an empty string removes the key. */
export function setSectionLabel(entry: Entry, label: string): Entry {
  return label ? { ...entry, sectionLabel: label } : omit(entry, 'sectionLabel');
}

/** The 0-based indices of the entries that start a row, per size, in song order. */
export function forcedRowStarts(song: Song): Record<PrintSize, number[]> {
  const indices = (size: PrintSize) =>
    song.entries.flatMap((entry, i) => (hasForcedRowStart(entry, size) ? [i] : []));
  return { a4: indices('a4'), a5: indices('a5') };
}
