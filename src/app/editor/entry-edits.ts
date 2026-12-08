// Milestone 2, feature 4 "Note and timing editing": pure edits of one entry.
// Spec: docs/milestones/02-editor/04-note-and-timing-editing.md
// The rules are ported from the old KalimbaPrintSong.vue, quirks included.
import type { Entry, NoteName, NoteTime, Song } from '../music/types';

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
