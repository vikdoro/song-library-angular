// Milestone 2, feature 4 "Note and timing editing": the pure entry edits.
// Spec: docs/milestones/02-editor/04-note-and-timing-editing.md
// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the flag edits.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
import type { Entry, NoteTime, Song } from '../music/types';
import { SCORE_FIXTURES } from '../score/score-page/score-page.fixtures';
import { computeRows } from '../print/layout';
import {
  entryTime,
  forcedRowStarts,
  hasForcedRowStart,
  hasNote,
  replaceEntry,
  setEntryTime,
  setSectionLabel,
  TIME_OPTIONS,
  tineColor,
  toggleFlag,
  toggleForcedRowStart,
  toggleNote,
  toggleSectionStart,
} from './entry-edits';

const HALF = '\u{1D157}\u{1D165}';
const QUARTER = '♩';
const EIGHTH = '♪';

/** Every field but `notes` (or but `entries` for a song). */
const without = (value: object, field: string) =>
  Object.fromEntries(Object.entries(value).filter(([k]) => k !== field));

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

describe('TIME_OPTIONS', () => {
  it('lists the old time buttons in order, with their labels', () => {
    expect(TIME_OPTIONS.map((t) => [t.value, t.label])).toEqual([
      ['full', '\u{1D15D}'],
      ['half', HALF],
      ['dottedHalf', `${HALF}.`],
      ['fourth', QUARTER],
      ['dottedFourth', `${QUARTER}.`],
      ['eighth', EIGHTH],
      ['dottedEighth', `${EIGHTH}.`],
      ['sixteenth', '♬'],
      ['halfRest', `${HALF}r`],
      ['dottedHalfRest', `${HALF}.r`],
      ['fourthRest', `${QUARTER}r`],
      ['dottedFourthRest', `${QUARTER}.r`],
      ['eighthRest', `${EIGHTH}r`],
    ]);
  });
});

describe('entryTime', () => {
  it('is the time of the first note', () => {
    expect(entryTime({ notes: [{ note: 'c', time: 'half' }] })).toBe('half');
    expect(
      entryTime({
        notes: [
          { note: 'g', time: 'eighth' },
          { note: 'a', time: 'half' },
        ],
      }),
    ).toBe('eighth');
    expect(entryTime({ notes: [{ note: 'rest', time: 'dottedHalfRest' }] })).toBe('dottedHalfRest');
  });

  it('is fourth for an entry without notes', () => {
    expect(entryTime({ notes: [] })).toBe('fourth');
  });
});

describe('hasNote', () => {
  const chord: Entry = {
    notes: [
      { note: 'g', time: 'half' },
      { note: 'c1', time: 'half' },
    ],
  };

  it('is true for each note of the entry and false otherwise', () => {
    expect(hasNote(chord, 'g')).toBe(true);
    expect(hasNote(chord, 'c1')).toBe(true);
    expect(hasNote(chord, 'c')).toBe(false);
    expect(hasNote(chord, 'c2')).toBe(false);
    expect(hasNote({ notes: [] }, 'c')).toBe(false);
  });
});

describe('toggleNote', () => {
  it('builds a chord and takes it apart down to a quarter rest', () => {
    const one = toggleNote(frozen({ notes: [{ note: 'c', time: 'fourth' }] }), 'e');
    expect(one.notes).toEqual([
      { note: 'c', time: 'fourth' },
      { note: 'e', time: 'fourth' },
    ]);
    const two = toggleNote(frozen(one), 'c');
    expect(two.notes).toEqual([{ note: 'e', time: 'fourth' }]);
    const three = toggleNote(frozen(two), 'e');
    expect(three.notes).toEqual([{ note: 'rest', time: 'fourthRest' }]);
  });

  it('appends a new note after the others, in click order', () => {
    const entry = toggleNote(
      toggleNote(frozen({ notes: [{ note: 'e1', time: 'eighth' }] }), 'c'),
      'g1',
    );
    expect(entry.notes.map((n) => n.note)).toEqual(['e1', 'c', 'g1']);
    expect(entry.notes.every((n) => n.time === 'eighth')).toBe(true);
  });

  it.each<[NoteTime, NoteTime]>([
    ['halfRest', 'half'],
    ['dottedHalfRest', 'dottedHalf'],
    ['fourthRest', 'fourth'],
    ['dottedFourthRest', 'dottedFourth'],
    ['eighthRest', 'eighth'],
  ])('turns a %s rest into a %s note', (rest, note) => {
    const entry = toggleNote(frozen({ notes: [{ note: 'rest', time: rest }] }), 'g');
    expect(entry.notes).toEqual([{ note: 'g', time: note }]);
  });

  it.each<[NoteTime, NoteTime]>([
    ['half', 'halfRest'],
    ['dottedHalf', 'dottedHalfRest'],
    ['fourth', 'fourthRest'],
    ['dottedFourth', 'dottedFourthRest'],
    ['eighth', 'eighthRest'],
    ['full', 'fourthRest'],
    ['dottedEighth', 'fourthRest'],
    ['sixteenth', 'fourthRest'],
  ])('leaves a %s note as a %s rest when its last note is removed', (time, rest) => {
    const entry = toggleNote(frozen({ notes: [{ note: 'a1', time }] }), 'a1');
    expect(entry.notes).toEqual([{ note: 'rest', time: rest }]);
  });

  it('removes a chord note and keeps the other with its time', () => {
    const chord: Entry = {
      notes: [
        { note: 'g', time: 'half', lyrics: 'chord' },
        { note: 'a', time: 'half' },
      ],
    };
    const left = toggleNote(frozen(chord), 'g');
    expect(left.notes).toEqual([{ note: 'a', time: 'half' }]);
    expect(toggleNote(frozen(left), 'a').notes).toEqual([{ note: 'rest', time: 'halfRest' }]);
  });

  it('keeps the lyrics of kept notes and drops those of a replaced rest', () => {
    const withLyrics = toggleNote(
      frozen({ notes: [{ note: 'c', time: 'fourth', lyrics: 'la' }] }),
      'e',
    );
    expect(withLyrics.notes).toEqual([
      { note: 'c', time: 'fourth', lyrics: 'la' },
      { note: 'e', time: 'fourth' },
    ]);
    const fromRest = toggleNote(
      frozen({ notes: [{ note: 'rest', time: 'eighthRest', lyrics: 'x' }] }),
      'a',
    );
    expect(fromRest.notes).toEqual([{ note: 'a', time: 'eighth' }]);
  });

  it('adds with a mismatched rest time turned into its note form only for the new note', () => {
    const entry = toggleNote(frozen({ notes: [{ note: 'c', time: 'fourthRest' }] }), 'e');
    expect(entry.notes).toEqual([
      { note: 'c', time: 'fourthRest' },
      { note: 'e', time: 'fourth' },
    ]);
  });

  it('adds a quarter note to an entry without notes', () => {
    expect(toggleNote(frozen({ notes: [] }), 'd').notes).toEqual([{ note: 'd', time: 'fourth' }]);
  });

  it('keeps the entry flags', () => {
    const entry: Entry = {
      notes: [{ note: 'c', time: 'fourth' }],
      endsBar: true,
      hidden: true,
      startsRepeat: true,
      forcedRowStart: ['a5'],
      sectionStart: true,
      sectionLabel: 'B',
    };
    const flags = without(entry, 'notes');
    expect(without(toggleNote(frozen(entry), 'e'), 'notes')).toEqual(flags);
    expect(without(toggleNote(frozen(entry), 'c'), 'notes')).toEqual(flags);
  });

  it('returns a new entry', () => {
    const entry = frozen<Entry>({ notes: [{ note: 'c', time: 'fourth' }] });
    expect(toggleNote(entry, 'e')).not.toBe(entry);
    expect(toggleNote(entry, 'c')).not.toBe(entry);
  });
});

describe('setEntryTime', () => {
  it('sets the time of every note, keeping lyrics and flags', () => {
    const chord: Entry = {
      notes: [
        { note: 'g', time: 'half', lyrics: 'chord' },
        { note: 'a', time: 'half' },
      ],
      endsBar: true,
    };
    const result = setEntryTime(frozen(chord), 'dottedFourth');
    expect(result).toEqual({
      notes: [
        { note: 'g', time: 'dottedFourth', lyrics: 'chord' },
        { note: 'a', time: 'dottedFourth' },
      ],
      endsBar: true,
    });
  });

  it('sets a rest time on a note and a note time on a rest without converting', () => {
    expect(
      setEntryTime(frozen({ notes: [{ note: 'c', time: 'fourth' }] }), 'halfRest').notes,
    ).toEqual([{ note: 'c', time: 'halfRest' }]);
    expect(
      setEntryTime(frozen({ notes: [{ note: 'rest', time: 'fourthRest' }] }), 'eighth').notes,
    ).toEqual([{ note: 'rest', time: 'eighth' }]);
  });

  it('returns a new entry', () => {
    const entry = frozen<Entry>({ notes: [{ note: 'c', time: 'fourth' }] });
    expect(setEntryTime(entry, 'half')).not.toBe(entry);
  });
});

describe('replaceEntry', () => {
  const song = frozen<Song>(SCORE_FIXTURES[1]); // 6 entries

  it('replaces one entry and keeps the others', () => {
    const result = replaceEntry(song, 1, (e) => toggleNote(e, 'g'));
    expect(result).not.toBe(song);
    expect(result.entries).not.toBe(song.entries);
    expect(result.entries).toHaveLength(6);
    expect(result.entries[1].notes.map((n) => n.note)).toEqual(['e', 'g']);
    for (const i of [0, 2, 3, 4, 5]) expect(result.entries[i]).toBe(song.entries[i]);
    expect(without(result, 'entries')).toEqual(without(song, 'entries'));
  });

  it('passes the entry at the index to the change', () => {
    const seen: Entry[] = [];
    replaceEntry(song, 2, (e) => {
      seen.push(e);
      return e;
    });
    expect(seen).toEqual([song.entries[2]]);
  });

  it.each([-1, 6, 100, 1.5])('returns the song itself for index %s', (index) => {
    expect(replaceEntry(song, index, () => ({ notes: [] }))).toBe(song);
  });
});

describe('tineColor', () => {
  it.each([
    ['c', 'rgba(209, 66, 92, 1)'],
    ['c1', 'rgba(209, 66, 92, 1)'],
    ['c2', 'rgba(209, 66, 92, 1)'],
    ['d', 'rgba(233, 153, 80, 1)'],
    ['e1', 'rgba(234, 218, 82, 1)'],
    ['f', 'rgba(159, 197, 77, 1)'],
    ['g1', 'rgba(59, 128, 110, 1)'],
    ['a', 'rgba(86, 57, 196, 1)'],
    ['b1', 'rgba(217, 97, 175, 1)'],
    ['rest', '#888'],
    ['x', '#888'],
  ])('gives %s the colour %s', (note, colour) => {
    expect(tineColor(note)).toBe(colour);
  });
});

// Milestone 2, feature 8 "Bars, repeats, row breaks and sections".
describe('toggleFlag', () => {
  const plain: Entry = { notes: [{ note: 'c', time: 'fourth', lyrics: 'la' }] };
  const flags = ['endsBar', 'startsRepeat', 'endsRepeat', 'hidden'] as const;

  it.each(flags)('sets %s to true on an entry without it, keeping the rest', (flag) => {
    const entry = frozen({ ...plain, sectionStart: true, forcedRowStart: ['a5'] });
    const next = toggleFlag(entry, flag);
    expect(next).not.toBe(entry);
    expect(next[flag]).toBe(true);
    expect(without(next, flag)).toEqual(entry);
    expect(next.notes).toBe(entry.notes);
  });

  it.each(flags)('removes %s (the key itself) when it is true', (flag) => {
    const entry = frozen({ ...plain, [flag]: true });
    const next = toggleFlag(entry, flag);
    expect(flag in next).toBe(false);
    expect(next).toEqual(plain);
  });

  it.each(flags)('treats a stored false like a missing %s', (flag) => {
    expect(toggleFlag(frozen({ ...plain, [flag]: false }), flag)[flag]).toBe(true);
  });

  it('round-trips to an equal entry', () => {
    const entry = frozen(plain);
    expect(toggleFlag(toggleFlag(entry, 'endsBar'), 'endsBar')).toEqual(entry);
  });

  it('changes only the one flag', () => {
    const entry = frozen({ ...plain, endsBar: true, hidden: true });
    expect(toggleFlag(entry, 'startsRepeat')).toEqual({
      ...plain,
      endsBar: true,
      hidden: true,
      startsRepeat: true,
    });
  });
});

describe('forced row starts', () => {
  const plain: Entry = { notes: [{ note: 'c', time: 'fourth' }] };

  it('hasForcedRowStart reads the list per size', () => {
    expect(hasForcedRowStart(plain, 'a4')).toBe(false);
    expect(hasForcedRowStart({ ...plain, forcedRowStart: ['a5'] }, 'a4')).toBe(false);
    expect(hasForcedRowStart({ ...plain, forcedRowStart: ['a5'] }, 'a5')).toBe(true);
    expect(hasForcedRowStart({ ...plain, forcedRowStart: ['a5', 'a4'] }, 'a4')).toBe(true);
  });

  it('adds a size to the end of the list, creating it when missing', () => {
    expect(toggleForcedRowStart(frozen(plain), 'a4')).toEqual({ ...plain, forcedRowStart: ['a4'] });
    expect(toggleForcedRowStart(frozen({ ...plain, forcedRowStart: ['a5'] }), 'a4')).toEqual({
      ...plain,
      forcedRowStart: ['a5', 'a4'],
    });
  });

  it('removes a size and keeps the order of the others, unknown values included', () => {
    const entry = frozen({ ...plain, forcedRowStart: ['x', 'a4', 'a5'] });
    expect(toggleForcedRowStart(entry, 'a4').forcedRowStart).toEqual(['x', 'a5']);
  });

  it('removes the key when the list empties', () => {
    const next = toggleForcedRowStart(frozen({ ...plain, forcedRowStart: ['a5'] }), 'a5');
    expect('forcedRowStart' in next).toBe(false);
    expect(next).toEqual(plain);
  });

  it('never shares the list with the old entry', () => {
    const entry = { ...plain, forcedRowStart: ['a5'] };
    const next = toggleForcedRowStart(entry, 'a4');
    expect(next.forcedRowStart).not.toBe(entry.forcedRowStart);
    expect(entry.forcedRowStart).toEqual(['a5']);
  });

  it('changes the rows of that size only (score fixture one)', () => {
    const song = structuredClone(SCORE_FIXTURES[0]);
    const sizes = (s: Song, size: 'a4' | 'a5') =>
      computeRows(s, { size }).rows.map((r) => r.length);
    const edited = replaceEntry(song, 4, (e) => toggleForcedRowStart(e, 'a4'));
    expect(sizes(song, 'a4')).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(sizes(edited, 'a4')).toEqual([3, 1, 2, 3, 3, 3, 3, 3, 3]);
    expect(sizes(edited, 'a5')).toEqual(sizes(song, 'a5'));
    const unforced = replaceEntry(song, 19, (e) => toggleForcedRowStart(e, 'a5'));
    expect(sizes(song, 'a5')).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
    expect(sizes(unforced, 'a5')).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
  });

  it('forcedRowStarts lists 0-based indices per size, in song order', () => {
    const song = structuredClone(SCORE_FIXTURES[0]);
    expect(forcedRowStarts(song)).toEqual({ a4: [], a5: [19] });
    song.entries[2] = { ...song.entries[2], forcedRowStart: ['a5', 'a4'] };
    song.entries[7] = { ...song.entries[7], forcedRowStart: ['a4'] };
    expect(forcedRowStarts(song)).toEqual({ a4: [2, 7], a5: [2, 19] });
    expect(forcedRowStarts({ ...song, entries: [] })).toEqual({ a4: [], a5: [] });
  });
});

describe('sections', () => {
  const plain: Entry = { notes: [{ note: 'c', time: 'fourth' }], endsBar: true };

  it('toggleSectionStart sets sectionStart, keeping everything else', () => {
    const next = toggleSectionStart(frozen(plain));
    expect(next).toEqual({ ...plain, sectionStart: true });
    expect(toggleSectionStart(frozen({ ...plain, sectionStart: false })).sectionStart).toBe(true);
  });

  it('toggleSectionStart off removes sectionStart and sectionLabel', () => {
    const next = toggleSectionStart(frozen({ ...plain, sectionStart: true, sectionLabel: 'B' }));
    expect('sectionStart' in next).toBe(false);
    expect('sectionLabel' in next).toBe(false);
    expect(next).toEqual(plain);
  });

  it('setSectionLabel stores the text as typed, spaces included', () => {
    const entry = frozen({ ...plain, sectionStart: true });
    expect(setSectionLabel(entry, "A'").sectionLabel).toBe("A'");
    expect(setSectionLabel(entry, ' Verse 2 ').sectionLabel).toBe(' Verse 2 ');
    expect(without(setSectionLabel(entry, 'x'), 'sectionLabel')).toEqual(entry);
  });

  it('setSectionLabel with an empty string removes the key', () => {
    const next = setSectionLabel(frozen({ ...plain, sectionStart: true, sectionLabel: 'B' }), '');
    expect('sectionLabel' in next).toBe(false);
    expect(next).toEqual({ ...plain, sectionStart: true });
  });
});
