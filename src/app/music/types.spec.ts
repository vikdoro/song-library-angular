// Milestone 1, feature 3 "Song types and demo songs".
// Spec: docs/milestones/01-song-list-and-score-viewer/03-song-types-and-demo-songs.md
// These checks are mostly at compile time: `ng test` type-checks spec files, so a field that
// is missing, renamed or retyped in ./types breaks the build of this file.
import { Bar, Entry, NoteName, NoteTime, Row, Song, ThumbNote } from './types';

// Same lists as the old validator (scripts/lib/validate-song.mjs), in type order.
const NOTE_NAMES = [
  'c',
  'd',
  'e',
  'f',
  'g',
  'a',
  'b',
  'c1',
  'd1',
  'e1',
  'f1',
  'g1',
  'a1',
  'b1',
  'c2',
  'd2',
  'e2',
  'rest',
] as const satisfies readonly NoteName[];

const NOTE_TIMES = [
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
] as const satisfies readonly NoteTime[];

// Exhaustiveness: every member of the unions is in the lists above (no extra names or times).
type Missing<T, L extends readonly unknown[]> = Exclude<T, L[number]>;
const noExtraNoteNames: [Missing<NoteName, typeof NOTE_NAMES>] extends [never] ? true : false =
  true;
const noExtraNoteTimes: [Missing<NoteTime, typeof NOTE_TIMES>] extends [never] ? true : false =
  true;

// Every field of the old types, with its old type.
const note: ThumbNote = { note: 'c1', time: 'fourth', lyrics: 'Ta -' };
const entry: Entry = {
  notes: [note, { note: 'rest', time: 'eighthRest' }],
  hidden: false,
  endsBar: true,
  startsRepeat: true,
  endsRepeat: true,
  extraBottomMargin: 12,
  middleCSide: 'left',
  forcedRowStart: ['a4', 'a5'],
  sectionStart: true,
  sectionLabel: 'C',
};
const bar: Bar = [entry];
const row: Row = [bar, [entry, entry]];
const fullSong: Song = {
  title: 'Title',
  subtitle: 'Subtitle',
  key: 'the water is wide',
  time: '3/4',
  bpm: 90,
  isChristmas: false,
  published: true,
  parked: false,
  bookletExclude: false,
  tags: ['Folk'],
  origin: 'Hungarian',
  locale: 'hu',
  artist: 'Someone',
  phrases: [0],
  entries: [entry],
  rowLength: 8,
  breakAfterBar: true,
  debugPrint: false,
  verses: ['Line one\nLine two'],
};
const minimalSong: Song = {
  title: 'T',
  key: 'k',
  time: '4/4',
  isChristmas: false,
  published: false,
  entries: [{ notes: [{ note: 'c', time: 'fourth' }] }],
};

// Things the old types reject must stay rejected.
// @ts-expect-error 'f2' is not a tine on a 17-key kalimba
const badNote: ThumbNote = { note: 'f2', time: 'fourth' };
// @ts-expect-error 'quarter' is not a NoteTime (the old name is 'fourth')
const badTime: ThumbNote = { note: 'c', time: 'quarter' };
// @ts-expect-error middleCSide is 'left' or 'right' only
const badSide: Entry = { notes: [note], middleCSide: 'middle' };
// @ts-expect-error isChristmas and published are required
const missingFlags: Song = { title: 'T', key: 'k', time: '4/4', entries: [] };

describe('song types', () => {
  it('have the old note names and note times', () => {
    expect(NOTE_NAMES).toHaveLength(18);
    expect(NOTE_TIMES).toHaveLength(13);
    expect(noExtraNoteNames && noExtraNoteTimes).toBe(true);
  });

  it('accept every field of the old Song, Entry and ThumbNote shapes', () => {
    expect(row.flat()).toHaveLength(3);
    expect(Object.keys(fullSong)).toHaveLength(19);
    expect(Object.keys(entry)).toHaveLength(10);
    expect(minimalSong.entries[0].notes[0].lyrics).toBeUndefined();
  });

  it('keep rejected values out at compile time', () => {
    expect([badNote, badTime, badSide, missingFlags]).toHaveLength(4);
  });
});
