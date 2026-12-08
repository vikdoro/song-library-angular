// Milestone 2, feature 2 "Song validation".
// Spec: docs/milestones/02-editor/02-song-validation.md
// Ported from the old app's tests/validateSong.test.ts. The "real song library" cases run
// against the demo songs instead of the old song files.
import { DEMO_SONGS, SongFolder } from './demo/demo-songs';
import { Song } from './types';
import { findDuplicateKeys, NOTE_NAMES, NOTE_TIMES, validateSong } from './validate-song';

// Message paths: everything before the first ': '
const paths = (messages: string[]) => messages.map((m) => m.split(': ')[0]);

function song(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Test',
    key: 'test',
    time: '4/4',
    isChristmas: false,
    published: false,
    entries: [
      { notes: [{ note: 'c1', time: 'fourth', lyrics: 'La' }] },
      { notes: [{ note: 'rest', time: 'fourthRest' }] },
    ],
    ...overrides,
  };
}

function withNote(note: Record<string, unknown>) {
  return song({ entries: [{ notes: [{ note: 'c', time: 'fourth' }] }, { notes: [note] }] });
}

function withEntry(entry: Record<string, unknown>) {
  return song({ entries: [{ notes: [{ note: 'c', time: 'fourth' }], ...entry }] });
}

describe('NOTE_NAMES / NOTE_TIMES', () => {
  it('match the 17 tines plus rest from types.ts', () => {
    expect([...NOTE_NAMES].sort()).toEqual([
      'a',
      'a1',
      'b',
      'b1',
      'c',
      'c1',
      'c2',
      'd',
      'd1',
      'd2',
      'e',
      'e1',
      'e2',
      'f',
      'f1',
      'g',
      'g1',
      'rest',
    ]);
  });

  it('match NoteTime from types.ts', () => {
    expect([...NOTE_TIMES].sort()).toEqual([
      'dottedEighth',
      'dottedFourth',
      'dottedFourthRest',
      'dottedHalf',
      'dottedHalfRest',
      'eighth',
      'eighthRest',
      'fourth',
      'fourthRest',
      'full',
      'half',
      'halfRest',
      'sixteenth',
    ]);
  });
});

describe('validateSong: valid input', () => {
  it('accepts a minimal song with no errors or warnings', () => {
    expect(validateSong(song())).toEqual({ errors: [], warnings: [] });
  });

  it('accepts every optional field when well-formed', () => {
    const full = song({
      subtitle: 's',
      artist: 'a',
      origin: 'Hungarian',
      locale: 'hu',
      bpm: 96,
      rowLength: 8,
      tags: ['Children'],
      verses: ['v'],
      phrases: [0, 1],
      parked: true,
      bookletExclude: true,
      breakAfterBar: false,
      debugPrint: true,
      entries: [
        {
          notes: [
            { note: 'e2', time: 'dottedHalf' },
            { note: 'c', time: 'dottedHalf' },
          ],
          hidden: false,
          endsBar: true,
          startsRepeat: true,
          endsRepeat: false,
          sectionStart: true,
          sectionLabel: 'A',
          extraBottomMargin: 4,
          middleCSide: 'left',
          forcedRowStart: ['a4', 'a5'],
        },
        { notes: [{ note: 'rest', time: 'halfRest' }] },
      ],
    });
    expect(validateSong(full)).toEqual({ errors: [], warnings: [] });
  });

  it('accepts a typed Song and does not change it', () => {
    const typed: Song = {
      title: 'Typed',
      key: 'typed',
      time: '3/4',
      isChristmas: false,
      published: true,
      entries: [{ notes: [{ note: 'g', time: 'dottedHalf', lyrics: 'Hey ' }], endsBar: true }],
    };
    const before = structuredClone(typed);
    expect(validateSong(typed)).toEqual({ errors: [], warnings: [] });
    expect(typed).toEqual(before);
  });

  it('returns fresh arrays on every call', () => {
    const first = validateSong(song());
    first.errors.push('x: y');
    expect(validateSong(song())).toEqual({ errors: [], warnings: [] });
  });
});

describe('validateSong: errors', () => {
  const cases: [string, unknown, string][] = [
    ['not an object', [[{ note: 'c', time: 'fourth' }]], 'song'],
    ['null', null, 'song'],
    ['undefined', undefined, 'song'],
    ['missing title', song({ title: undefined }), 'title'],
    ['blank title', song({ title: '  ' }), 'title'],
    ['missing key', song({ key: '' }), 'key'],
    ['bad time', song({ time: 'four' }), 'time'],
    ['non-boolean published', song({ published: 'yes' }), 'published'],
    ['missing isChristmas', song({ isChristmas: undefined }), 'isChristmas'],
    ['non-boolean parked', song({ parked: 1 }), 'parked'],
    ['non-string origin', song({ origin: 3 }), 'origin'],
    ['non-positive bpm', song({ bpm: -1 }), 'bpm'],
    ['zero bpm', song({ bpm: 0 }), 'bpm'],
    ['non-integer rowLength', song({ rowLength: 2.5 }), 'rowLength'],
    ['tags not an array of strings', song({ tags: 'Children' }), 'tags'],
    ['verses with a non-string', song({ verses: ['a', 2] }), 'verses'],
    ['phrases with a non-integer', song({ phrases: [0, 'x'] }), 'phrases'],
    ['empty entries', song({ entries: [] }), 'entries'],
    ['missing entries', song({ entries: undefined }), 'entries'],
    ['entry not an object', song({ entries: [null] }), 'entries[0]'],
    ['entry with no notes', song({ entries: [{ notes: [] }] }), 'entries[0].notes'],
    ['note not an object', song({ entries: [{ notes: ['c'] }] }), 'entries[0].notes[0]'],
    ['unknown note', withNote({ note: 'f2', time: 'fourth' }), 'entries[1].notes[0].note'],
    ['unknown time', withNote({ note: 'c', time: 'quarter' }), 'entries[1].notes[0].time'],
    [
      'non-string lyrics',
      withNote({ note: 'c', time: 'fourth', lyrics: 7 }),
      'entries[1].notes[0].lyrics',
    ],
    ['non-boolean endsBar', withEntry({ endsBar: 'yes' }), 'entries[0].endsBar'],
    ['non-string sectionLabel', withEntry({ sectionLabel: 1 }), 'entries[0].sectionLabel'],
    ['bad middleCSide', withEntry({ middleCSide: 'up' }), 'entries[0].middleCSide'],
    ['bad forcedRowStart', withEntry({ forcedRowStart: ['a3'] }), 'entries[0].forcedRowStart'],
  ];

  for (const [name, input, path] of cases) {
    it(`reports ${name} at ${path}`, () => {
      expect(paths(validateSong(input).errors)).toContain(path);
    });
  }

  it('returns only the song error for a legacy bare array', () => {
    const result = validateSong([[{ note: 'c', time: 'fourth' }]]);
    expect(paths(result.errors)).toEqual(['song']);
    expect(result.warnings).toEqual([]);
  });

  it('formats messages as "<path>: <text>"', () => {
    const [message] = validateSong(song({ time: 'four' })).errors;
    expect(message).toMatch(/^time: \S/);
  });

  it('reports every problem, not just the first', () => {
    const result = validateSong(
      song({
        title: '',
        bpm: 'fast',
        entries: [{ notes: [{ note: 'x', time: 'y' }] }, { notes: [] }],
      }),
    );
    expect(paths(result.errors)).toEqual([
      'title',
      'bpm',
      'entries[0].notes[0].note',
      'entries[0].notes[0].time',
      'entries[1].notes',
    ]);
  });

  it('uses the old message texts', () => {
    expect(validateSong([]).errors).toEqual(['song: expected a song object']);
    expect(validateSong(song({ title: ' ' })).errors).toEqual(['title: expected non-empty string']);
    expect(validateSong(song({ time: '4-4' })).errors).toEqual(["time: expected 'N/N'"]);
    expect(validateSong(song({ published: 1 })).errors).toEqual(['published: expected boolean']);
    expect(validateSong(song({ bpm: 0 })).errors).toEqual(['bpm: expected number > 0']);
    expect(validateSong(song({ rowLength: 0 })).errors).toEqual([
      'rowLength: expected positive integer',
    ]);
    expect(validateSong(song({ tags: [1] })).errors).toEqual(['tags: expected array of strings']);
    expect(validateSong(song({ phrases: [0.5] })).errors).toEqual([
      'phrases: expected array of integers',
    ]);
    expect(validateSong(song({ entries: [] })).errors).toEqual([
      'entries: expected a non-empty array',
    ]);
    expect(validateSong(song({ entries: [7] })).errors).toEqual(['entries[0]: expected an object']);
    expect(validateSong(withNote({ note: 'f2', time: 'fourth' })).errors).toEqual([
      'entries[1].notes[0].note: unknown note "f2"',
    ]);
    expect(validateSong(withNote({ note: 'c', time: 'quarter' })).errors).toEqual([
      'entries[1].notes[0].time: unknown time "quarter"',
    ]);
    expect(validateSong(withNote({ note: 'c', time: 'fourth', lyrics: 7 })).errors).toEqual([
      'entries[1].notes[0].lyrics: expected string',
    ]);
    expect(validateSong(withEntry({ extraBottomMargin: '4' })).errors).toEqual([
      'entries[0].extraBottomMargin: expected number',
    ]);
    expect(validateSong(withEntry({ middleCSide: 'up' })).errors).toEqual([
      "entries[0].middleCSide: expected 'left' or 'right'",
    ]);
    expect(validateSong(withEntry({ forcedRowStart: ['a3'] })).errors).toEqual([
      "entries[0].forcedRowStart: expected array of 'a4'/'a5'",
    ]);
  });
});

describe('validateSong: warnings', () => {
  it('warns about an unknown top-level field', () => {
    const result = validateSong(song({ foo: 1 }));
    expect(result.errors).toEqual([]);
    expect(paths(result.warnings)).toEqual(['foo']);
  });

  it('warns about unknown entry and note fields', () => {
    const result = validateSong(
      song({ entries: [{ notes: [{ note: 'c', time: 'fourth', velocity: 3 }], bar: 1 }] }),
    );
    expect(result.errors).toEqual([]);
    expect(paths(result.warnings).sort()).toEqual([
      'entries[0].bar',
      'entries[0].notes[0].velocity',
    ]);
  });

  it('warns when a rest has a note time or a note has a rest time', () => {
    const result = validateSong(
      song({
        entries: [
          { notes: [{ note: 'rest', time: 'eighth' }] },
          { notes: [{ note: 'g1', time: 'eighthRest' }] },
        ],
      }),
    );
    expect(result.errors).toEqual([]);
    expect(paths(result.warnings)).toEqual([
      'entries[0].notes[0].time',
      'entries[1].notes[0].time',
    ]);
  });

  it('warns once when phrases are out of range', () => {
    const result = validateSong(song({ phrases: [0, 2] }));
    expect(result.errors).toEqual([]);
    expect(paths(result.warnings)).toEqual(['phrases']);
  });

  it('warns when phrases are not strictly ascending', () => {
    expect(paths(validateSong(song({ phrases: [1, 1] })).warnings)).toEqual(['phrases']);
    expect(paths(validateSong(song({ phrases: [1, 0] })).warnings)).toEqual(['phrases']);
  });

  it('does not check phrases against entries that are themselves invalid', () => {
    const result = validateSong(song({ phrases: [0, 5], entries: 'none' }));
    expect(result.warnings).toEqual([]);
  });

  it('uses the old message texts', () => {
    expect(validateSong(song({ foo: 1 })).warnings).toEqual(['foo: unknown field']);
    expect(
      validateSong(song({ entries: [{ notes: [{ note: 'rest', time: 'eighth' }] }] })).warnings,
    ).toEqual(['entries[0].notes[0].time: eighth does not match note rest']);
    expect(validateSong(song({ phrases: [0, 2] })).warnings).toEqual([
      'phrases: index out of range (0..1)',
    ]);
    expect(validateSong(song({ phrases: [1, 0] })).warnings).toEqual([
      'phrases: not strictly ascending',
    ]);
  });
});

describe('findDuplicateKeys', () => {
  it('lists keys used by more than one file, sorted and once each', () => {
    expect(
      findDuplicateKeys([
        { key: 'b', file: 'x.js' },
        { key: 'a', file: 'y.js' },
        { key: 'b', file: 'z.js' },
        { key: 'a', file: 'w.js' },
        { key: 'b', file: 'v.js' },
        { key: 'c', file: 'u.js' },
      ] as { key: string; file: string }[]),
    ).toEqual(['a', 'b']);
  });

  it('returns nothing when keys are unique', () => {
    expect(
      findDuplicateKeys([
        { key: 'a', file: 'x.js' },
        { key: 'b', file: 'y.js' },
      ] as { key: string; file: string }[]),
    ).toEqual([]);
  });

  it('returns nothing for an empty list', () => {
    expect(findDuplicateKeys([])).toEqual([]);
  });
});

describe('validateSong on the demo songs', () => {
  const FOLDERS: readonly SongFolder[] = ['hu', 'en', 'shared'];
  const all = FOLDERS.flatMap((folder) => DEMO_SONGS[folder].map((s) => ({ folder, song: s })));

  it('has demo songs to check', () => {
    expect(all.length).toBeGreaterThan(0);
  });

  for (const { folder, song: demo } of all) {
    it(`finds no errors or warnings in ${folder}/${demo.key}`, () => {
      expect(validateSong(demo)).toEqual({ errors: [], warnings: [] });
    });
  }

  it('finds no duplicate keys among the demo songs', () => {
    expect(findDuplicateKeys(all.map(({ song: s }) => s))).toEqual([]);
  });
});
