// Milestone 1, feature 8 "Score page": fixture songs for the score page tests.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
// Type-only imports: the golden capture script loads this file with Node.
import type { Entry, NoteName, Song } from '../../music/types';

const MELODY: NoteName[] = ['c1', 'd1', 'e1', 'g', 'a', 'b', 'f', 'd', 'e', 'c2', 'b1', 'a1'];

const note = (i: number, extra: Partial<Entry> = {}): Entry => ({
  notes: [
    { note: MELODY[i % MELODY.length], time: 'fourth', lyrics: i < 6 ? `la${i}` : undefined },
  ],
  ...extra,
});

/**
 * 3/4, row length 3, 24 entries: 8 rows of one bar each (more than the first-page rows of
 * both sizes). A repeat from entry 3 to entry 8, a section start at entry 12 (never drawn by
 * the old app), a rest, a hidden entry, an A5-only forced row start mid-bar, a subtitle,
 * three verses, and a final bar end (double bar).
 */
const repeatsAndVerses: Song = {
  title: 'Fixture Song',
  subtitle: 'Fixture subtitle',
  key: 'score fixture one',
  time: '3/4',
  isChristmas: false,
  published: true,
  rowLength: 3,
  entries: Array.from({ length: 24 }, (_, i) => {
    if (i === 3) return note(i, { startsRepeat: true });
    if (i === 8) return note(i, { endsRepeat: true });
    if (i === 12) return note(i, { sectionStart: true, sectionLabel: 'B' });
    if (i === 15) return { notes: [{ note: 'rest', time: 'fourthRest' }] };
    if (i === 17) return note(i, { hidden: true });
    if (i === 19) return note(i, { forcedRowStart: ['a5'] });
    return note(i);
  }),
  verses: [
    'First verse line one\nFirst verse line two',
    'Second verse\nline two',
    'Third verse\nline two',
  ],
};

/**
 * 4/4, default row length, 6 entries: one full bar, then an unfinished bar whose last entry
 * ends a repeat (so no final double bar). A solo middle C, a chord, no subtitle, no verses.
 */
const unfinishedEnd: Song = {
  title: 'Second Fixture',
  key: 'score-fixture-two',
  time: '4/4',
  isChristmas: false,
  published: false,
  entries: [
    { notes: [{ note: 'c', time: 'fourth' }] },
    { notes: [{ note: 'e', time: 'fourth' }] },
    {
      notes: [
        { note: 'g', time: 'half', lyrics: 'chord' },
        { note: 'a', time: 'half' },
      ],
    },
    { notes: [{ note: 'd1', time: 'fourth' }] },
    { notes: [{ note: 'e1', time: 'fourth' }] },
    { notes: [{ note: 'c1', time: 'fourth' }], endsRepeat: true },
  ],
};

export const SCORE_FIXTURES: readonly Song[] = [repeatsAndVerses, unfinishedEnd];
