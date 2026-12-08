// Milestone 2, feature 13 "Octave up and down": the pure octave shift.
// Spec: docs/milestones/02-editor/13-octave-up-and-down.md
import type { Entry, NoteName, Song } from '../music/types';
import { canShiftOctave, shiftOctave } from './song-octave';

/** Deep-frozen copy, so any mutation by a helper throws. */
function frozen<T>(value: T): T {
  const copy = structuredClone(value);
  const freeze = (v: unknown): void => {
    if (v && typeof v === 'object') {
      Object.values(v).forEach(freeze);
      Object.freeze(v);
    }
  };
  freeze(copy);
  return copy;
}

const one = (note: NoteName, extra: Partial<Entry> = {}): Entry => ({
  notes: [{ note, time: note === 'rest' ? 'fourthRest' : 'fourth' }],
  ...extra,
});

const songOf = (entries: Entry[], extra: Partial<Song> = {}): Song =>
  frozen({
    title: 'Octave',
    key: 'octave',
    time: '4/4',
    isChristmas: false,
    published: true,
    entries,
    ...extra,
  });

const notesOf = (song: Song) => song.entries.map((e) => e.notes.map((n) => n.note));

const LOW: NoteName[] = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
const MIDDLE: NoteName[] = ['c1', 'd1', 'e1', 'f1', 'g1', 'a1', 'b1'];
const HIGH: NoteName[] = ['c2', 'd2', 'e2'];
const UP: Record<string, NoteName> = {
  c: 'c1',
  d: 'd1',
  e: 'e1',
  f: 'f1',
  g: 'g1',
  a: 'a1',
  b: 'b1',
  c1: 'c2',
  d1: 'd2',
  e1: 'e2',
};
const DOWN: Record<string, NoteName> = Object.fromEntries(
  Object.entries(UP).map(([from, to]) => [to, from as NoteName]),
);

describe('canShiftOctave', () => {
  it.each(Object.keys(UP))('up: true for a song of only %s', (note) => {
    expect(canShiftOctave(songOf([one(note as NoteName)]), 'up')).toBe(true);
  });

  it.each(['f1', 'g1', 'a1', 'b1', ...HIGH])('up: false for a song of only %s', (note) => {
    expect(canShiftOctave(songOf([one(note as NoteName)]), 'up')).toBe(false);
  });

  it.each(Object.keys(DOWN))('down: true for a song of only %s', (note) => {
    expect(canShiftOctave(songOf([one(note as NoteName)]), 'down')).toBe(true);
  });

  it.each(LOW)('down: false for a song of only %s', (note) => {
    expect(canShiftOctave(songOf([one(note)]), 'down')).toBe(false);
  });

  it('is false in a direction when one note of many, even inside a chord, has no tine there', () => {
    const chord: Entry = {
      notes: [
        { note: 'c1', time: 'half' },
        { note: 'g1', time: 'half' },
      ],
    };
    const song = songOf([one('c'), one('d1'), chord]);
    expect(canShiftOctave(song, 'up')).toBe(false); // g1 has no g2
    expect(canShiftOctave(song, 'down')).toBe(false); // c has no lower c
    expect(canShiftOctave(songOf([one('c1'), chord]), 'down')).toBe(true);
  });

  it('ignores rests', () => {
    const song = songOf([one('rest'), one('e1'), one('rest')]);
    expect(canShiftOctave(song, 'up')).toBe(true);
    expect(canShiftOctave(song, 'down')).toBe(true);
  });

  it('is false both ways for a song with no notes, or only rests', () => {
    for (const song of [songOf([]), songOf([one('rest'), one('rest')]), songOf([{ notes: [] }])]) {
      expect(canShiftOctave(song, 'up')).toBe(false);
      expect(canShiftOctave(song, 'down')).toBe(false);
    }
  });

  it('is true both ways for c1, d1 and e1 only', () => {
    const song = songOf([one('c1'), one('d1'), one('e1')]);
    expect(canShiftOctave(song, 'up')).toBe(true);
    expect(canShiftOctave(song, 'down')).toBe(true);
  });
});

describe('shiftOctave', () => {
  it('moves every note up by an octave', () => {
    const notes = Object.keys(UP) as NoteName[];
    const next = shiftOctave(songOf(notes.map((n) => one(n))), 'up');
    expect(notesOf(next)).toEqual(notes.map((n) => [UP[n]]));
  });

  it('moves every note down by an octave', () => {
    const notes = [...MIDDLE, ...HIGH];
    const next = shiftOctave(songOf(notes.map((n) => one(n))), 'down');
    expect(notesOf(next)).toEqual(notes.map((n) => [DOWN[n]]));
  });

  it('moves chords note by note, in order, keeping each note’s time and lyrics', () => {
    const chord: Entry = {
      notes: [
        { note: 'e', time: 'dottedHalf', lyrics: 'la' },
        { note: 'c', time: 'dottedHalf' },
      ],
    };
    const next = shiftOctave(songOf([chord]), 'up');
    expect(next.entries[0].notes).toEqual([
      { note: 'e1', time: 'dottedHalf', lyrics: 'la' },
      { note: 'c1', time: 'dottedHalf' },
    ]);
  });

  it('leaves rests alone, and keeps every entry and song field', () => {
    const entries: Entry[] = [
      one('c1', { endsBar: true, sectionStart: true, sectionLabel: 'A' }),
      { notes: [{ note: 'rest', time: 'halfRest', lyrics: '' }], hidden: true },
      one('d1', { startsRepeat: true, forcedRowStart: ['a5'], middleCSide: 'left' }),
      { notes: [{ note: 'e1', time: 'eighth', lyrics: 'ho -' }], endsRepeat: true },
    ];
    const song = songOf(entries, { phrases: [2], tags: ['Folk'], bpm: 90, rowLength: 3 });
    expect(shiftOctave(song, 'down')).toEqual({
      ...song,
      entries: [
        one('c', { endsBar: true, sectionStart: true, sectionLabel: 'A' }),
        { notes: [{ note: 'rest', time: 'halfRest', lyrics: '' }], hidden: true },
        one('d', { startsRepeat: true, forcedRowStart: ['a5'], middleCSide: 'left' }),
        { notes: [{ note: 'e', time: 'eighth', lyrics: 'ho -' }], endsRepeat: true },
      ],
    });
  });

  it('returns a new song without changing the given one', () => {
    const song = songOf([one('c'), one('rest')]); // frozen: a mutation would throw
    const next = shiftOctave(song, 'up');
    expect(next).not.toBe(song);
    expect(next.entries).not.toBe(song.entries);
    expect(notesOf(song)).toEqual([['c'], ['rest']]);
  });

  it('up then down gives the same song back', () => {
    const song = songOf([one('c'), one('rest'), one('a'), one('e1')]);
    expect(shiftOctave(shiftOctave(song, 'up'), 'down')).toEqual(song);
  });

  it('returns the same song, unchanged, when it cannot move that way', () => {
    const high = songOf([one('c1'), one('c2')]);
    expect(shiftOctave(high, 'up')).toBe(high);
    const low = songOf([one('c'), one('c1')]);
    expect(shiftOctave(low, 'down')).toBe(low);
    const rests = songOf([one('rest')]);
    expect(shiftOctave(rests, 'up')).toBe(rests);
    expect(shiftOctave(rests, 'down')).toBe(rests);
  });
});
