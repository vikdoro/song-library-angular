// Milestone 1, feature 8 "Score page": the framework-free part of the old read-only score.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
import { DEMO_SONGS } from '../music/demo/demo-songs';
import type { Song } from '../music/types';
import { FIRST_PAGE_ROWS } from '../print/page-sizes';
import {
  printSizeFromQuery,
  scoreRows,
  ScoreRowView,
  timeSignature,
  verseGroups,
} from './score-view';
import { SCORE_FIXTURES } from './score-page/score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;

/** Flat entry indices where `pick` holds, in order. */
const flatWhere = (rows: ScoreRowView[], pick: (e: ScoreRowView['entries'][number]) => boolean) =>
  rows.flatMap((r) => r.entries).flatMap((e, i) => (pick(e) ? [i] : []));

describe('FIRST_PAGE_ROWS', () => {
  it('is the old value: 7 rows on an A4 first page, 5 on A5', () => {
    expect(FIRST_PAGE_ROWS).toEqual({ a4: 7, a5: 5 });
  });
});

describe('printSizeFromQuery', () => {
  it.each([
    [null, 'a4'],
    [undefined, 'a4'],
    ['', 'a4'],
    ['a4', 'a4'],
    ['A4', 'a4'],
    ['a5', 'a5'],
    ['A5', 'a5'],
    ['letter', 'a4'],
    [' a5', 'a4'],
  ] as const)('%j gives %s', (value, size) => {
    expect(printSizeFromQuery(value)).toBe(size);
  });
});

describe('timeSignature', () => {
  it.each([
    ['4/4', '4', '4'],
    ['3/4', '3', '4'],
    ['6/8', '6', '8'],
    ['4', '4', null],
    ['', null, null],
  ])('%j gives %j over %j', (time, measure, unit) => {
    expect(timeSignature(time)).toEqual({ measure, unit });
  });
});

describe('verseGroups (the old algorithm, expectations taken from the old function)', () => {
  /** A verse of `n` lines whose first line is `<tag>1`. */
  const v = (n: number, tag: string) =>
    Array.from({ length: n }, (_, i) => `${tag}${i + 1}`).join('\n');
  const firstLines = (groups: string[][]) => groups.map((g) => g.map((x) => x.split('\n')[0]));

  it.each([
    ['no verses', [], []],
    ['one short verse', [v(2, 'a')], [['a1']]],
    [
      'the fixture: a short trailing group borrows from the one before',
      [v(2, 'a'), v(2, 'b'), v(2, 'c')],
      [['a1'], ['b1', 'c1']],
    ],
    [
      'single lines: the trailing group borrows up to four lines',
      [v(1, 'a'), v(1, 'b'), v(1, 'c'), v(1, 'd'), v(1, 'e')],
      [['a1'], ['b1', 'c1', 'd1', 'e1']],
    ],
    ['a long verse never joins a group past eight lines', [v(2, 'a'), v(9, 'b')], [['a1'], ['b1']]],
    ['two three-line verses share a group', [v(3, 'a'), v(3, 'b')], [['a1', 'b1']]],
    [
      'a lone previous verse is never moved',
      [v(4, 'a'), v(4, 'b'), v(1, 'c')],
      [['a1'], ['b1'], ['c1']],
    ],
    [
      'pairs of two-line verses',
      [v(2, 'a'), v(2, 'b'), v(2, 'c'), v(2, 'd'), v(3, 'e')],
      [['a1', 'b1'], ['c1', 'd1'], ['e1']],
    ],
    [
      'a trailing group that already has four lines',
      [v(3, 'a'), v(3, 'b'), v(2, 'c'), v(1, 'd')],
      [
        ['a1', 'b1'],
        ['c1', 'd1'],
      ],
    ],
  ])('%s', (_, verses, expected) => {
    expect(firstLines(verseGroups(verses))).toEqual(expected);
  });

  it('keeps every verse once, in order, and does not change the input', () => {
    const verses = [v(1, 'a'), v(1, 'b'), v(1, 'c'), v(1, 'd'), v(1, 'e')];
    const copy = [...verses];
    expect(verseGroups(verses).flat()).toEqual(copy);
    expect(verses).toEqual(copy);
  });
});

describe('scoreRows', () => {
  it('packs the fixture into rows as computeRows does, per size', () => {
    expect(scoreRows(fixtureOne, 'a4').map((r) => r.entries.length)).toEqual([
      3, 3, 3, 3, 3, 3, 3, 3,
    ]);
    // The A5-only forced row start at entry 19 splits the bar 18-20.
    expect(scoreRows(fixtureOne, 'a5').map((r) => r.entries.length)).toEqual([
      3, 3, 3, 3, 3, 3, 1, 2, 3,
    ]);
    expect(scoreRows(fixtureTwo, 'a4').map((r) => r.entries.length)).toEqual([3, 3]);
  });

  it('keeps entries in song order, as the copies computeRows makes', () => {
    const entries = scoreRows(fixtureOne, 'a4').flatMap((r) => r.entries.map((e) => e.entry));
    expect(entries.map((e) => e.notes)).toEqual(fixtureOne.entries.map((e) => e.notes));
    expect(entries[0]).not.toBe(fixtureOne.entries[0]);
  });

  it('passes the middle C side from computeRows through', () => {
    const [first] = scoreRows(fixtureTwo, 'a4')[0].entries;
    // Solo middle C followed by e (right of middle C): drawn on the left.
    expect(first.entry.middleCSide).toBe('left');
    expect(fixtureTwo.entries[0].middleCSide).toBeUndefined();
  });

  it.each(['a4', 'a5'] as const)('marks first-page rows and the page break at %s', (size) => {
    const rows = scoreRows(fixtureOne, size);
    const n = size === 'a4' ? 7 : 5;
    expect(rows.map((r) => r.firstPage)).toEqual(rows.map((_, i) => i < n));
    expect(rows.map((r) => r.pageBreakBefore)).toEqual(rows.map((_, i) => i === n));
  });

  it('has no page break when the song fits the first page', () => {
    const rows = scoreRows(fixtureTwo, 'a4');
    expect(rows.every((r) => r.firstPage && !r.pageBreakBefore)).toBe(true);
  });

  it('shows the time signature in the first row only', () => {
    expect(scoreRows(fixtureOne, 'a5').map((r) => r.showTime)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it.each(['a4', 'a5'] as const)('places repeat signs and bar lines (fixture one, %s)', (size) => {
    const rows = scoreRows(fixtureOne, size);
    expect(flatWhere(rows, (e) => e.startsRepeat)).toEqual([3]);
    expect(flatWhere(rows, (e) => e.endsRepeat)).toEqual([8]);
    // Bar ends every 3 beats; the one at 8 is drawn as the end repeat sign instead.
    expect(flatWhere(rows, (e) => e.barDivider)).toEqual([2, 5, 11, 14, 17, 20, 23]);
    expect(flatWhere(rows, (e) => e.finalDoubleBar)).toEqual([23]);
  });

  it('draws no final double bar when the song does not end on a bar end', () => {
    const rows = scoreRows(fixtureTwo, 'a4');
    expect(flatWhere(rows, (e) => e.barDivider)).toEqual([2]);
    expect(flatWhere(rows, (e) => e.endsRepeat)).toEqual([5]);
    expect(flatWhere(rows, (e) => e.finalDoubleBar)).toEqual([]);
  });

  it('draws no final double bar when the last bar ends with a repeat', () => {
    const song: Song = {
      ...fixtureTwo,
      entries: fixtureTwo.entries
        .slice(0, 3)
        .map((e, i) => (i === 2 ? { ...e, endsRepeat: true } : e)),
    };
    const rows = scoreRows(song, 'a4');
    expect(flatWhere(rows, (e) => e.endsRepeat)).toEqual([2]);
    expect(flatWhere(rows, (e) => e.barDivider || e.finalDoubleBar)).toEqual([]);
  });

  it('draws the final double bar only at the very last entry, not at earlier bar ends', () => {
    const song: Song = { ...fixtureTwo, entries: fixtureTwo.entries.slice(0, 3) };
    const rows = scoreRows(song, 'a4');
    expect(flatWhere(rows, (e) => e.barDivider)).toEqual([2]);
    expect(flatWhere(rows, (e) => e.finalDoubleBar)).toEqual([2]);
  });

  it('gives no rows for a song without entries', () => {
    expect(scoreRows({ ...fixtureTwo, entries: [] }, 'a4')).toEqual([]);
  });

  it('does not change the song', () => {
    const before = structuredClone(fixtureOne);
    scoreRows(fixtureOne, 'a5');
    expect(fixtureOne).toEqual(before);
  });
});

// Milestone 2, feature 3 "Edit mode and entry selection".
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
describe('scoreRows: entry index and the editing layout', () => {
  const mennybol = DEMO_SONGS.hu.find((s) => s.key === 'mennybol-az-angyal') as Song;
  const indices = (rows: ScoreRowView[]) => rows.flatMap((r) => r.entries.map((e) => e.index));
  const sizes = (rows: ScoreRowView[]) => rows.map((r) => r.entries.length);

  it.each([
    ['a4', {}],
    ['a5', {}],
    ['a4', { editing: true }],
    ['a5', { editing: true }],
  ] as const)('gives every entry its flat index (%s, %o)', (size, options) => {
    const rows = scoreRows(fixtureOne, size, options);
    expect(indices(rows)).toEqual(fixtureOne.entries.map((_, i) => i));
    expect(indices(scoreRows(mennybol, size, options))).toEqual(mennybol.entries.map((_, i) => i));
  });

  it('is the read-only layout with no options, {} or editing: false', () => {
    const plain = scoreRows(fixtureOne, 'a5');
    expect(scoreRows(fixtureOne, 'a5', {})).toEqual(plain);
    expect(scoreRows(fixtureOne, 'a5', { editing: false })).toEqual(plain);
    expect(sizes(plain)).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
  });

  it('lays out one bar per row when editing, ignoring forced row starts', () => {
    expect(sizes(scoreRows(fixtureOne, 'a5', { editing: true }))).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
  });

  it('lays out one bar per row when editing, ignoring the row length (mennybol-az-angyal, A5)', () => {
    expect(sizes(scoreRows(mennybol, 'a5'))).toEqual([3, 2, 3, 2, 3, 3, 3, 2, 3, 2, 3, 3]);
    expect(sizes(scoreRows(mennybol, 'a5', { editing: true }))).toEqual([5, 5, 3, 3, 5, 5, 3, 3]);
    expect(sizes(scoreRows(mennybol, 'a4', { editing: true }))).toEqual([5, 5, 3, 3, 5, 5, 3, 3]);
  });

  it('keeps the first-page, time, repeat and bar-line flags when editing', () => {
    const rows = scoreRows(fixtureOne, 'a5', { editing: true });
    expect(rows.map((r) => r.firstPage)).toEqual(rows.map((_, i) => i < 5));
    expect(rows.map((r) => r.pageBreakBefore)).toEqual(rows.map((_, i) => i === 5));
    expect(rows.map((r) => r.showTime)).toEqual(rows.map((_, i) => i === 0));
    expect(flatWhere(rows, (e) => e.startsRepeat)).toEqual([3]);
    expect(flatWhere(rows, (e) => e.endsRepeat)).toEqual([8]);
    expect(flatWhere(rows, (e) => e.barDivider)).toEqual([2, 5, 11, 14, 17, 20, 23]);
    expect(flatWhere(rows, (e) => e.finalDoubleBar)).toEqual([23]);
  });

  it('passes the middle C side through when editing', () => {
    const [first] = scoreRows(fixtureTwo, 'a4', { editing: true })[0].entries;
    expect(first.entry.middleCSide).toBe('left');
  });
});
