// Fixtures for milestone 1, feature 7 "Entry rendering".
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
//
// Synthetic entries (no song data). The component tests render each one, and
// kalimba-entry.golden.ts holds the old app's KalimbaEntry DOM for the same
// fixtures. Keep this file type-only in its imports: the parity script in the
// spec runs it directly with Node.
import type { Entry } from '../../music/types';

export interface EntryFixture {
  name: string;
  entry: Entry;
  noLyrics?: boolean;
}

export const ENTRY_FIXTURES: EntryFixture[] = [
  { name: 'left-note', entry: { notes: [{ note: 'd', time: 'fourth' }] } },
  { name: 'right-note', entry: { notes: [{ note: 'g', time: 'half' }] } },
  {
    name: 'chord',
    entry: {
      notes: [
        { note: 'c1', time: 'fourth' },
        { note: 'e', time: 'fourth' },
      ],
    },
  },
  {
    name: 'chord-one-side',
    entry: {
      notes: [
        { note: 'g', time: 'fourth' },
        { note: 'd1', time: 'fourth' },
      ],
    },
  },
  {
    name: 'glissando-right',
    entry: {
      notes: [
        { note: 'e', time: 'eighth' },
        { note: 'g', time: 'eighth' },
        { note: 'b', time: 'eighth' },
      ],
    },
  },
  {
    name: 'glissando-left',
    entry: {
      notes: [
        { note: 'd', time: 'fourth', lyrics: 'glis' },
        { note: 'f', time: 'fourth' },
        { note: 'a', time: 'fourth' },
      ],
    },
  },
  { name: 'rest-half', entry: { notes: [{ note: 'rest', time: 'half' }] } },
  { name: 'rest-fourth-rest', entry: { notes: [{ note: 'rest', time: 'fourthRest' }] } },
  { name: 'rest-dotted-half', entry: { notes: [{ note: 'rest', time: 'dottedHalf' }] } },
  { name: 'rest-empty', entry: { notes: [] } },
  { name: 'hidden', entry: { hidden: true, notes: [{ note: 'a', time: 'fourth' }] } },
  { name: 'hidden-rest', entry: { hidden: true, notes: [{ note: 'rest', time: 'eighth' }] } },
  { name: 'lyrics', entry: { notes: [{ note: 'c1', time: 'fourth', lyrics: 'Twin' }] } },
  {
    name: 'chord-lyrics',
    entry: {
      notes: [
        { note: 'c1', time: 'fourth' },
        { note: 'e', time: 'fourth', lyrics: 'kle' },
      ],
    },
  },
  { name: 'no-lyrics', noLyrics: true, entry: { notes: [{ note: 'b', time: 'fourth' }] } },
  { name: 'middle-c-right', entry: { notes: [{ note: 'c', time: 'fourth' }] } },
  { name: 'middle-c-left', entry: { middleCSide: 'left', notes: [{ note: 'c', time: 'fourth' }] } },
  {
    name: 'middle-c-chord',
    entry: {
      notes: [
        { note: 'c', time: 'fourth' },
        { note: 'd', time: 'fourth' },
      ],
    },
  },
  { name: 'full-two-dots', entry: { notes: [{ note: 'e2', time: 'full' }] } },
  { name: 'dotted-half', entry: { notes: [{ note: 'd2', time: 'dottedHalf' }] } },
  { name: 'dotted-eighth', entry: { notes: [{ note: 'f1', time: 'dottedEighth' }] } },
  { name: 'sixteenth', entry: { notes: [{ note: 'a1', time: 'sixteenth' }] } },
];
