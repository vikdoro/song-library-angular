// Milestone 1, feature 6 "Row layout".
// The first four describe blocks are the old app's tests/printLayout.test.ts, unchanged in
// meaning. The "port details" block pins behaviour of the old computeRows that those cases
// leave open.
// Spec: docs/milestones/01-song-list-and-score-viewer/06-row-layout.md
import type { Entry, NoteName, NoteTime, Row, Song } from '../music/types';
import { computeRows, TINE_NOTES } from './layout';

const e = (note: NoteName = 'd', time: NoteTime = 'fourth', extra: Partial<Entry> = {}): Entry => ({
  notes: [{ note, time }],
  ...extra,
});

const song = (entries: Entry[], extra: Partial<Song> = {}): Song => ({
  title: 'Test',
  key: 'test',
  time: '4/4',
  isChristmas: false,
  published: true,
  entries,
  ...extra,
});

const quarters = (n: number) => Array.from({ length: n }, () => e());
const eighths = (n: number) => Array.from({ length: n }, () => e('d', 'eighth'));
const rowSizes = (rows: Row[]) => rows.map((r) => r.length);
const sorted = (set: Set<number>) => [...set].sort((a, b) => a - b);

describe('computeRows: bar ends', () => {
  it('ends bars by time signature', () => {
    const { barEndIndices } = computeRows(song(quarters(8)), { size: 'a5' });
    expect(sorted(barEndIndices)).toEqual([3, 7]);
  });

  it('ends a bar early on endsBar and restarts the count', () => {
    const entries = quarters(8);
    entries[1] = e('d', 'fourth', { endsBar: true });
    const { barEndIndices } = computeRows(song(entries), { size: 'a5' });
    expect(sorted(barEndIndices)).toEqual([1, 5]);
  });
});

describe('computeRows: editing', () => {
  it('lays out one musical bar per row, each entry in its own group', () => {
    const { rows } = computeRows(song(quarters(10)), { size: 'a4', editing: true });
    expect(rowSizes(rows)).toEqual([4, 4, 2]);
    expect(rows[0].every((group) => group.length === 1)).toBe(true);
  });
});

describe('computeRows: print packing', () => {
  it('uses the size default row length without breakAfterBar', () => {
    const s = song(quarters(10), { breakAfterBar: false });
    expect(rowSizes(computeRows(s, { size: 'a5' }).rows)).toEqual([4, 4, 2]);
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([5, 5]);
  });

  it('prefers the song rowLength over the size default', () => {
    const s = song(quarters(9), { breakAfterBar: false, rowLength: 3 });
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([3, 3, 3]);
  });

  it('packs whole bars when breakAfterBar is on (the default)', () => {
    const entries = [
      ...quarters(3),
      e('d', 'fourth', { endsBar: true }),
      e('d', 'fourth', { endsBar: true }),
    ];
    // bars: [0..3] (4) and [4] (1)
    expect(rowSizes(computeRows(song(entries), { size: 'a4' }).rows)).toEqual([5]);
    expect(rowSizes(computeRows(song(entries), { size: 'a5' }).rows)).toEqual([4, 1]);
  });

  it('splits a bar heavier than the row length evenly', () => {
    expect(rowSizes(computeRows(song(eighths(8)), { size: 'a5' }).rows)).toEqual([4, 4]);
  });

  it('weighs rest-only entries as half', () => {
    const rests = Array.from({ length: 8 }, () => e('rest', 'fourthRest'));
    const s = song(rests, { breakAfterBar: false });
    expect(rowSizes(computeRows(s, { size: 'a5' }).rows)).toEqual([8]);
  });

  it('starts a forced row only for the matching size', () => {
    const entries = quarters(8);
    entries[2] = e('d', 'fourth', { forcedRowStart: ['a4'] });
    const s = song(entries, { breakAfterBar: false });
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([2, 5, 1]);
    expect(rowSizes(computeRows(s, { size: 'a5' }).rows)).toEqual([4, 4]);
  });
});

describe('computeRows: middle C side', () => {
  it('places a solo middle C run opposite the next played note', () => {
    const s = song([e('c'), e('c'), e('e'), e('c'), e('d')]);
    const flat = computeRows(s, { size: 'a5', editing: true }).rows.flat().flat();
    expect(flat.map((x) => x.middleCSide)).toEqual(['left', 'left', undefined, 'right', undefined]);
  });

  it('defaults a trailing solo middle C to the right', () => {
    const s = song([e('d'), e('c')]);
    const flat = computeRows(s, { size: 'a5', editing: true }).rows.flat().flat();
    expect(flat[1].middleCSide).toBe('right');
  });

  it('does not mutate the input entries', () => {
    const entries = [e('c'), e('e')];
    const before = JSON.stringify(entries);
    computeRows(song(entries), { size: 'a5' });
    expect(JSON.stringify(entries)).toBe(before);
  });
});

describe('computeRows: port details', () => {
  it('exports the tine layout outward from middle C', () => {
    expect(TINE_NOTES.join(' ')).toBe('d2 b1 g1 e1 c1 a f d c e g b d1 f1 a1 c2 e2');
    expect(TINE_NOTES.indexOf('c')).toBe(8);
  });

  it('counts beats in the time signature unit', () => {
    const barEnds = (s: Song) => sorted(computeRows(s, { size: 'a4' }).barEndIndices);
    expect(barEnds(song(quarters(6), { time: '3/4' }))).toEqual([2, 5]);
    expect(barEnds(song(eighths(12), { time: '6/8' }))).toEqual([5, 11]);
    expect(barEnds(song(Array.from({ length: 4 }, () => e('d', 'half'))))).toEqual([1, 3]);
  });

  it('leaves an unfinished last bar out of barEndIndices', () => {
    expect(sorted(computeRows(song(quarters(5)), { size: 'a4' }).barEndIndices)).toEqual([3]);
  });

  it('times an entry by its first note', () => {
    const chord: Entry = {
      notes: [
        { note: 'd', time: 'half' },
        { note: 'e', time: 'fourth' },
      ],
    };
    const { barEndIndices } = computeRows(song([chord, chord, e(), e()]), { size: 'a4' });
    expect(sorted(barEndIndices)).toEqual([1]);
  });

  it('never puts part of a bar on the next row when whole bars fit', () => {
    expect(rowSizes(computeRows(song(quarters(12)), { size: 'a4' }).rows)).toEqual([4, 4, 4]);
    const loose = song(quarters(12), { breakAfterBar: false });
    expect(rowSizes(computeRows(loose, { size: 'a4' }).rows)).toEqual([5, 5, 2]);
  });

  it('gives the extra entries of an uneven split to the first rows', () => {
    const s = song(eighths(10), { time: '5/4', rowLength: 4 });
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([4, 3, 3]);
  });

  it('merges a short row into the previous one when the two fit', () => {
    const entries = [...quarters(6), e('d', 'fourth', { endsBar: true })];
    // bar [0..5] (6) splits into 3 + 3, then the 1-entry bar joins the second half
    const s = song(entries, { time: '6/4' });
    expect(rowSizes(computeRows(s, { size: 'a5' }).rows)).toEqual([3, 4]);
  });

  it('never merges across a forced row start', () => {
    const entries = quarters(6);
    entries[3] = e('d', 'fourth', { forcedRowStart: ['a4', 'a5'] });
    const s = song(entries, { breakAfterBar: false });
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([3, 3]);
  });

  it('adds no empty row for a forced start on the first entry', () => {
    const entries = quarters(5);
    entries[0] = e('d', 'fourth', { forcedRowStart: ['a4'] });
    const s = song(entries, { breakAfterBar: false });
    expect(rowSizes(computeRows(s, { size: 'a4' }).rows)).toEqual([5]);
  });

  it('ignores forced row starts and rowLength in editing mode', () => {
    const entries = quarters(8);
    entries[2] = e('d', 'fourth', { forcedRowStart: ['a4'] });
    const s = song(entries, { rowLength: 2 });
    expect(rowSizes(computeRows(s, { size: 'a4', editing: true }).rows)).toEqual([4, 4]);
  });

  it('puts each entry in its own group, as a copy of the input entry', () => {
    const s = song(quarters(6), { breakAfterBar: false });
    const { rows } = computeRows(s, { size: 'a4' });
    expect(rows.flat().every((group) => group.length === 1)).toBe(true);
    const first = rows[0][0][0];
    expect(first).toEqual(s.entries[0]);
    expect(first).not.toBe(s.entries[0]);
  });

  it('treats a chord with middle C as not solo', () => {
    const chord: Entry = {
      notes: [
        { note: 'c', time: 'fourth' },
        { note: 'e', time: 'fourth' },
      ],
    };
    const flat = computeRows(song([chord, e('d')]), { size: 'a4' })
      .rows.flat()
      .flat();
    expect(flat[0].middleCSide).toBeUndefined();
  });

  it('looks past rests when choosing the middle C side', () => {
    const s = song([e('c'), e('rest', 'fourthRest'), e('e')]);
    const flat = computeRows(s, { size: 'a4', editing: true }).rows.flat().flat();
    expect(flat.map((x) => x.middleCSide)).toEqual(['left', undefined, undefined]);
  });

  it('counts middle C next to a rest in the same entry as solo', () => {
    const withRest: Entry = {
      notes: [
        { note: 'c', time: 'fourth' },
        { note: 'rest', time: 'fourthRest' },
      ],
    };
    const flat = computeRows(song([withRest, e('d')]), { size: 'a4' })
      .rows.flat()
      .flat();
    expect(flat[0].middleCSide).toBe('right');
  });
});
