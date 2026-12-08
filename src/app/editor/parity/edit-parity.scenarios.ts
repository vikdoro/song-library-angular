// Milestone 2, feature 15 "Parity check and release": the edits made in both the old and the new
// editor. Spec: docs/milestones/02-editor/15-parity-check-and-release.md
// Type-only imports: the golden capture script loads this file with esbuild, outside Angular.
import type { NoteName, NoteTime } from '../../music/types';

/**
 * One user action in the editor, done through the page the way a person would (clicks, typing).
 * Entry indexes are 0-based positions in the song's entries at the time of the step.
 */
export type EditStep =
  /** Click entry `index` (opens the panel on it). */
  | { do: 'select'; index: number }
  /** Click a tine of the panel's keyboard. */
  | { do: 'tine'; note: Exclude<NoteName, 'rest'> }
  /** Click a time button of the panel. */
  | { do: 'time'; time: NoteTime }
  /** Click the "+" before entry `index`; `index` equal to the entry count is the "+" at the end. */
  | { do: 'insert'; index: number }
  /** Click the panel's "next →". */
  | { do: 'next' }
  /** Click the "×" on entry `index`. */
  | { do: 'delete'; index: number }
  /** Click the panel's "Delete entry". */
  | { do: 'delete-selected' }
  /** Click one of the panel's flag checkboxes for the selected entry. */
  | {
      do: 'flag';
      flag:
        | 'endsBar'
        | 'rowStartA5'
        | 'rowStartA4'
        | 'startsRepeat'
        | 'endsRepeat'
        | 'hidden'
        | 'phraseBreak';
    }
  /** Replace the text of a song field and send one input event. */
  | { do: 'field'; field: 'title' | 'time' | 'rowLength' | 'bpm'; value: string }
  /** Click a song checkbox. */
  | { do: 'check'; field: 'breakAfterBar' | 'published' | 'parked' }
  /** Click a chip. */
  | { do: 'chip'; group: 'tags' | 'origin' | 'locale'; value: string }
  /** Focus the selected entry's syllable field, replace its text and send one input event. */
  | { do: 'syllable'; text: string }
  /** A key in the syllable field: Enter leaves it, Shift+arrows move to the next/previous entry. */
  | { do: 'syllable-key'; key: 'Enter' | 'ShiftRight' | 'ShiftLeft' }
  /** Put `text` in the raw lyrics box and click "Apply lyrics". */
  | { do: 'apply-lyrics'; text: string }
  /** Click "Clear lyrics". */
  | { do: 'clear-lyrics' }
  /** Click a shift-lyrics button of the panel. */
  | { do: 'shift-lyrics'; direction: 'forward' | 'backward' }
  /** Put the caret in the phrase box at `line` (0-based), `column`, and press `key`. */
  | { do: 'phrase-key'; key: 'Enter' | 'Backspace'; line: number; column: number }
  /** Click "Octave +" or "Octave -". */
  | { do: 'octave'; direction: 'up' | 'down' };

export interface EditScenario {
  /** Unique, kebab-case; the golden's key. */
  readonly name: string;
  /** The route language the song is opened under (its list language). */
  readonly lang: 'hu' | 'en';
  /** A demo song key (`src/app/music/demo/`). */
  readonly song: string;
  /** Done after Edit, in order. Save is clicked after the last one. */
  readonly steps: readonly EditStep[];
}

/**
 * Every scenario keeps clear of the agreed departures from the old app (feature 15 spec,
 * "Departures the scenarios avoid"), so old and new must save the same document.
 */
export const EDIT_SCENARIOS: readonly EditScenario[] = [
  {
    name: 'notes-and-times',
    lang: 'en',
    song: 'ode-to-joy',
    steps: [
      { do: 'select', index: 0 },
      { do: 'tine', note: 'c1' },
      { do: 'time', time: 'half' },
      { do: 'select', index: 2 },
      { do: 'tine', note: 'f1' },
      { do: 'select', index: 3 },
      { do: 'time', time: 'eighth' },
      { do: 'select', index: 5 },
      { do: 'tine', note: 'f1' },
      { do: 'tine', note: 'a1' },
      { do: 'select', index: 8 },
      { do: 'time', time: 'fourthRest' },
    ],
  },
  {
    name: 'insert-and-delete',
    lang: 'en',
    song: 'ode-to-joy',
    steps: [
      { do: 'insert', index: 4 },
      { do: 'tine', note: 'g' },
      { do: 'select', index: 62 },
      { do: 'next' },
      { do: 'tine', note: 'c1' },
      { do: 'time', time: 'half' },
      { do: 'insert', index: 64 },
      { do: 'select', index: 10 },
      { do: 'delete-selected' },
      { do: 'delete', index: 20 },
    ],
  },
  {
    name: 'flags-and-row-starts',
    lang: 'hu',
    song: 'en-elmentem-a-vasarba-felpenzzel',
    steps: [
      { do: 'select', index: 3 },
      { do: 'flag', flag: 'endsBar' },
      { do: 'select', index: 4 },
      { do: 'flag', flag: 'startsRepeat' },
      { do: 'select', index: 7 },
      { do: 'flag', flag: 'endsRepeat' },
      { do: 'select', index: 9 },
      { do: 'flag', flag: 'hidden' },
      { do: 'select', index: 12 },
      { do: 'flag', flag: 'rowStartA4' },
      { do: 'flag', flag: 'rowStartA5' },
      { do: 'select', index: 20 },
      { do: 'flag', flag: 'rowStartA5' },
      { do: 'select', index: 24 },
      { do: 'flag', flag: 'rowStartA4' },
      { do: 'flag', flag: 'rowStartA4' },
    ],
  },
  {
    name: 'song-details',
    lang: 'hu',
    song: 'tavaszi-szel-vizet-araszt',
    steps: [
      { do: 'field', field: 'title', value: 'Tavaszi szél (próba)' },
      { do: 'field', field: 'time', value: '3/4' },
      { do: 'field', field: 'rowLength', value: '3' },
      { do: 'field', field: 'bpm', value: '96' },
      { do: 'check', field: 'breakAfterBar' },
      { do: 'check', field: 'published' },
      { do: 'check', field: 'parked' },
      { do: 'chip', group: 'tags', value: 'Folk' },
      { do: 'chip', group: 'tags', value: 'Children' },
      { do: 'chip', group: 'tags', value: 'Easy' },
      { do: 'chip', group: 'origin', value: 'International' },
      { do: 'chip', group: 'locale', value: 'en' },
    ],
  },
  {
    name: 'inline-lyrics',
    lang: 'hu',
    song: 'mennybol-az-angyal',
    steps: [
      { do: 'select', index: 0 },
      { do: 'syllable', text: 'Mennyből ' },
      { do: 'syllable-key', key: 'ShiftRight' },
      { do: 'syllable', text: 'a' },
      { do: 'syllable-key', key: 'ShiftRight' },
      { do: 'syllable', text: '' },
      { do: 'syllable-key', key: 'ShiftRight' },
      { do: 'syllable-key', key: 'ShiftLeft' },
      { do: 'syllable', text: 'zz' },
      { do: 'syllable-key', key: 'Enter' },
      { do: 'select', index: 31 },
      { do: 'syllable', text: 'tok! ' },
      { do: 'syllable-key', key: 'Enter' },
    ],
  },
  {
    name: 'apply-lyrics-detects-phrases',
    lang: 'en',
    song: 'ode-to-joy',
    steps: [
      {
        do: 'apply-lyrics',
        text:
          'Joyful, joyful, we adore thee, God of glory, Lord of love;\n' +
          'Hearts unfold like flowers before thee, opening to the sun above.\n' +
          'Melt the clouds of sin and sadness; drive the dark of doubt away.',
      },
    ],
  },
  {
    name: 'apply-lyrics-chords',
    lang: 'hu',
    song: 'tavaszi-szel-vizet-araszt-ketszolamu',
    steps: [
      {
        do: 'apply-lyrics',
        text: 'Tavaszi szél vizet áraszt, virágom, virágom.\nMinden madár társat választ, virágom, virágom.',
      },
    ],
  },
  {
    name: 'shift-lyrics',
    lang: 'en',
    song: 'twinkle-twinkle-little-star',
    steps: [
      { do: 'select', index: 3 },
      { do: 'shift-lyrics', direction: 'forward' },
      { do: 'select', index: 10 },
      { do: 'shift-lyrics', direction: 'backward' },
      { do: 'shift-lyrics', direction: 'backward' },
    ],
  },
  {
    name: 'clear-lyrics',
    lang: 'hu',
    song: 'tavaszi-szel-vizet-araszt',
    steps: [{ do: 'clear-lyrics' }],
  },
  {
    name: 'phrases',
    lang: 'en',
    song: 'twinkle-twinkle-little-star',
    steps: [
      { do: 'select', index: 4 },
      { do: 'flag', flag: 'phraseBreak' },
      { do: 'select', index: 7 },
      { do: 'flag', flag: 'phraseBreak' },
      { do: 'phrase-key', key: 'Enter', line: 1, column: 3 },
      { do: 'phrase-key', key: 'Backspace', line: 4, column: 0 },
    ],
  },
  {
    name: 'octave',
    lang: 'hu',
    song: 'tavaszi-szel-vizet-araszt',
    steps: [
      { do: 'octave', direction: 'up' },
      { do: 'octave', direction: 'down' },
      { do: 'octave', direction: 'up' },
    ],
  },
];
