// Milestone 2, feature 2 "Song validation".
// Spec: docs/milestones/02-editor/02-song-validation.md
// Ported from the old app's scripts/lib/validate-song.mjs. Plain TypeScript, so the editor and
// command-line scripts can both call it.
import { NoteName, NoteTime } from './types';

/** What `validateSong` found. Messages are `'<path>: <text>'`. */
export interface SongValidation {
  errors: string[];
  warnings: string[];
}

/** The 17 tines plus `rest`. Keep in sync with `NoteName` in types.ts. */
export const NOTE_NAMES: readonly NoteName[] = [
  'e2',
  'c2',
  'a1',
  'f1',
  'd1',
  'b',
  'g',
  'e',
  'c',
  'd',
  'f',
  'a',
  'c1',
  'e1',
  'g1',
  'b1',
  'd2',
  'rest',
];

/** Keep in sync with `NoteTime` in types.ts. */
export const NOTE_TIMES: readonly NoteTime[] = [
  'full',
  'half',
  'dottedHalf',
  'fourth',
  'dottedFourth',
  'eighth',
  'dottedEighth',
  'sixteenth',
  'halfRest',
  'dottedHalfRest',
  'fourthRest',
  'dottedFourthRest',
  'eighthRest',
];

type Fields = Record<string, unknown>;
/** A test and the description of what it expects. */
type Rule = readonly [(value: unknown) => boolean, string];

const isString = (v: unknown): v is string => typeof v === 'string';
const isObject = (v: unknown): v is Fields =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const isIntegerArray = (v: unknown): v is number[] => Array.isArray(v) && v.every(Number.isInteger);
const isNoteName = (v: unknown): v is NoteName => (NOTE_NAMES as readonly unknown[]).includes(v);
const isNoteTime = (v: unknown): v is NoteTime => (NOTE_TIMES as readonly unknown[]).includes(v);

const RULES = {
  nonEmptyString: [(v) => isString(v) && v.trim() !== '', 'non-empty string'],
  string: [isString, 'string'],
  boolean: [(v) => typeof v === 'boolean', 'boolean'],
  time: [(v) => isString(v) && /^\d+\/\d+$/.test(v), "'N/N'"],
  positiveNumber: [(v) => typeof v === 'number' && v > 0, 'number > 0'],
  positiveInteger: [
    (v) => typeof v === 'number' && Number.isInteger(v) && v > 0,
    'positive integer',
  ],
  number: [(v) => typeof v === 'number', 'number'],
  stringArray: [(v) => Array.isArray(v) && v.every(isString), 'array of strings'],
  integerArray: [isIntegerArray, 'array of integers'],
  side: [(v) => v === 'left' || v === 'right', "'left' or 'right'"],
  rowStarts: [
    (v) => Array.isArray(v) && v.every((s) => s === 'a4' || s === 'a5'),
    "array of 'a4'/'a5'",
  ],
} satisfies Record<string, Rule>;

// Required fields must be present; optional ones are checked only when defined.
const REQUIRED_SONG_FIELDS: Record<string, Rule> = {
  title: RULES.nonEmptyString,
  key: RULES.nonEmptyString,
  time: RULES.time,
  isChristmas: RULES.boolean,
  published: RULES.boolean,
};

const OPTIONAL_SONG_FIELDS: Record<string, Rule> = {
  parked: RULES.boolean,
  bookletExclude: RULES.boolean,
  breakAfterBar: RULES.boolean,
  debugPrint: RULES.boolean,
  subtitle: RULES.string,
  artist: RULES.string,
  origin: RULES.string,
  locale: RULES.string,
  bpm: RULES.positiveNumber,
  rowLength: RULES.positiveInteger,
  tags: RULES.stringArray,
  verses: RULES.stringArray,
  phrases: RULES.integerArray,
};

const OPTIONAL_ENTRY_FIELDS: Record<string, Rule> = {
  hidden: RULES.boolean,
  endsBar: RULES.boolean,
  startsRepeat: RULES.boolean,
  endsRepeat: RULES.boolean,
  sectionStart: RULES.boolean,
  sectionLabel: RULES.string,
  extraBottomMargin: RULES.number,
  middleCSide: RULES.side,
  forcedRowStart: RULES.rowStarts,
};

const SONG_FIELDS = new Set([
  ...Object.keys(REQUIRED_SONG_FIELDS),
  ...Object.keys(OPTIONAL_SONG_FIELDS),
  'entries',
]);
const ENTRY_FIELDS = new Set([...Object.keys(OPTIONAL_ENTRY_FIELDS), 'notes']);
const NOTE_FIELDS = new Set(['note', 'time', 'lyrics']);

function checkFields(
  obj: Fields,
  rules: Record<string, Rule>,
  prefix: string,
  required: boolean,
  errors: string[],
): void {
  for (const [field, [test, expected]] of Object.entries(rules)) {
    const value = obj[field];
    if (value === undefined && !required) continue;
    if (!test(value)) errors.push(`${prefix}${field}: expected ${expected}`);
  }
}

function warnUnknown(
  obj: Fields,
  known: ReadonlySet<string>,
  prefix: string,
  warnings: string[],
): void {
  for (const field of Object.keys(obj)) {
    if (!known.has(field)) warnings.push(`${prefix}${field}: unknown field`);
  }
}

function checkNote(note: unknown, path: string, { errors, warnings }: SongValidation): void {
  if (!isObject(note)) {
    errors.push(`${path}: expected an object`);
    return;
  }
  const name = note['note'];
  const time = note['time'];
  const lyrics = note['lyrics'];
  if (!isNoteName(name)) errors.push(`${path}.note: unknown note ${JSON.stringify(name)}`);
  if (!isNoteTime(time)) {
    errors.push(`${path}.time: unknown time ${JSON.stringify(time)}`);
  } else if (isNoteName(name) && (name === 'rest') !== time.endsWith('Rest')) {
    warnings.push(`${path}.time: ${time} does not match note ${name}`);
  }
  if (lyrics !== undefined && !isString(lyrics)) errors.push(`${path}.lyrics: expected string`);
  warnUnknown(note, NOTE_FIELDS, `${path}.`, warnings);
}

function checkEntry(entry: unknown, path: string, result: SongValidation): void {
  if (!isObject(entry)) {
    result.errors.push(`${path}: expected an object`);
    return;
  }
  const notes = entry['notes'];
  if (!Array.isArray(notes) || !notes.length) {
    result.errors.push(`${path}.notes: expected a non-empty array`);
  } else {
    notes.forEach((note, j) => checkNote(note, `${path}.notes[${j}]`, result));
  }
  checkFields(entry, OPTIONAL_ENTRY_FIELDS, `${path}.`, false, result.errors);
  warnUnknown(entry, ENTRY_FIELDS, `${path}.`, result.warnings);
}

function checkPhrases(song: Fields, warnings: string[]): void {
  const phrases = song['phrases'];
  const entries = song['entries'];
  if (!isIntegerArray(phrases) || !Array.isArray(entries)) return;
  const outOfRange = phrases.some((p) => p < 0 || p >= entries.length);
  const unordered = phrases.some((p, i) => i > 0 && p <= phrases[i - 1]);
  if (outOfRange) warnings.push(`phrases: index out of range (0..${entries.length - 1})`);
  else if (unordered) warnings.push('phrases: not strictly ascending');
}

/** Checks data of untrusted shape against the song model, reporting every problem found. */
export function validateSong(song: unknown): SongValidation {
  if (!isObject(song)) return { errors: ['song: expected a song object'], warnings: [] };
  const result: SongValidation = { errors: [], warnings: [] };

  checkFields(song, REQUIRED_SONG_FIELDS, '', true, result.errors);
  checkFields(song, OPTIONAL_SONG_FIELDS, '', false, result.errors);
  warnUnknown(song, SONG_FIELDS, '', result.warnings);

  const entries = song['entries'];
  if (!Array.isArray(entries) || !entries.length) {
    result.errors.push('entries: expected a non-empty array');
  } else {
    entries.forEach((entry, i) => checkEntry(entry, `entries[${i}]`, result));
  }
  checkPhrases(song, result.warnings);
  return result;
}

/** The keys used more than once, each listed once, sorted. */
export function findDuplicateKeys(items: readonly { key: string }[]): string[] {
  const counts = new Map<string, number>();
  for (const { key } of items) counts.set(key, (counts.get(key) ?? 0) + 1);
  return [...counts]
    .filter(([, n]) => n > 1)
    .map(([key]) => key)
    .sort();
}
