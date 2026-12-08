// Milestone 2, feature 12 "Phrase editor": the phrase text, the phrase breaks, the line edits and
// phrase detection on Apply.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import type { Entry, Song } from '../music/types';
import { applyLyrics } from './song-lyrics';
import {
  applyLyricsAndPhrases,
  canTogglePhraseBreak,
  detectPhrases,
  isSyllableContinuation,
  joinPhraseLine,
  phraseStarts,
  phraseText,
  setPhraseLines,
  splitPhraseLine,
  togglePhraseBreak,
} from './song-phrases';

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

const REST = 'REST';
/** A syllable, `null` for a note without one, `REST` for a rest, an array for a chord. */
type Spec = string | null | (string | null)[];

function entry(spec: Spec): Entry {
  if (spec === REST) return { notes: [{ note: 'rest', time: 'fourthRest' }] };
  const notes = (Array.isArray(spec) ? spec : [spec]).map((lyric) => ({
    note: 'c' as const,
    time: 'fourth' as const,
    ...(lyric === null ? {} : { lyrics: lyric }),
  }));
  return { notes };
}

function song(specs: Spec[], phrases?: number[]): Song {
  return {
    title: 'Phrases',
    key: 'phrases',
    time: '4/4',
    isChristmas: false,
    published: true,
    entries: specs.map(entry),
    ...(phrases ? { phrases } : {}),
  };
}

// Entries 0–11; 7 is a rest. Two phrases end at 6 and 11.
const TWINKLE: Spec[] = [
  'Twin -',
  'kle',
  'twin -',
  'kle',
  'lit -',
  'tle',
  'star,',
  REST,
  'How',
  'I',
  'won -',
  'der',
];
const TWINKLE_TEXT = 'Twinkle twinkle little star,\nHow I wonder';

describe('isSyllableContinuation', () => {
  it.each([
    ['Dash -', true],
    ['to - ', true],
    ['one-', true],
    ['sült-', true],
    ['-', false],
    ['star,', false],
    ['I', false],
    ['', false],
    ['_', false],
  ])('%j → %s', (syllable, expected) => {
    expect(isSyllableContinuation(syllable)).toBe(expected);
  });
});

describe('phraseText', () => {
  it('gives one line per phrase, the words built from the syllables', () => {
    expect(phraseText(frozen(song(TWINKLE, [6, 11])))).toBe(TWINKLE_TEXT);
  });

  it('gives one line when the song has no phrases', () => {
    expect(phraseText(frozen(song(TWINKLE)))).toBe('Twinkle twinkle little star, How I wonder');
    expect(phraseText(frozen(song(TWINKLE, [])))).toBe('Twinkle twinkle little star, How I wonder');
  });

  it('drops the " -" marker, a trailing space with it, and keeps a hyphen in the word', () => {
    expect(phraseText(song(['to - ', 'day', 'one-', 'two']))).toBe('today one-two');
  });

  it('skips notes without a syllable and "_"', () => {
    expect(phraseText(song(['a', null, '_', 'b']))).toBe('a b');
  });

  it('ends a line at a phrase end on a note without a syllable', () => {
    expect(phraseText(song(['a', null, 'b'], [1, 2]))).toBe('a\nb');
    expect(phraseText(song([null, null], [0, 1]))).toBe('\n');
  });

  it('ends a line at a phrase end inside a word', () => {
    expect(phraseText(song(['Twin -', 'kle'], [0, 1]))).toBe('Twin\nkle');
  });

  it('ignores a phrase end on a rest', () => {
    expect(phraseText(song(['a', REST, 'b'], [1, 2]))).toBe('a b');
  });

  it('ends a line after the last note of a chord, not after each note', () => {
    expect(phraseText(song(['a', ['b', 'c'], 'd'], [1, 2]))).toBe('a b c\nd');
  });

  it('gives empty text for a song without non-rest notes', () => {
    expect(phraseText(song([REST, REST], [1]))).toBe('');
    expect(phraseText(song([]))).toBe('');
  });

  it('gives empty text when no note has a syllable and there are no phrases', () => {
    expect(phraseText(song([null, null]))).toBe('');
  });
});

describe('phraseStarts', () => {
  it.each([
    [undefined, []],
    [[], []],
    [[3], []],
    [[6, 11], [7]],
    [
      [2, 5, 9],
      [3, 6],
    ],
  ])('%j → %j', (phrases, starts) => {
    expect([...phraseStarts(phrases)]).toEqual(starts);
  });
});

describe('togglePhraseBreak', () => {
  it('removes the break before a phrase start', () => {
    const result = togglePhraseBreak(frozen(song(TWINKLE, [6, 11])), 7);
    expect(result.phrases).toEqual([11]);
  });

  it('adds a break before an entry inside a phrase, in order', () => {
    expect(togglePhraseBreak(frozen(song(TWINKLE, [6, 11])), 3).phrases).toEqual([2, 6, 11]);
    expect(togglePhraseBreak(frozen(song(TWINKLE, [6, 11])), 9).phrases).toEqual([6, 8, 11]);
    expect(togglePhraseBreak(frozen(song(TWINKLE, [6, 11])), 11).phrases).toEqual([6, 10, 11]);
  });

  it('keeps every other field', () => {
    const before = song(TWINKLE, [6, 11]);
    expect(togglePhraseBreak(frozen(before), 3)).toEqual({ ...before, phrases: [2, 6, 11] });
  });

  it('toggled twice gives an equal song', () => {
    const before = song(TWINKLE, [6, 11]);
    expect(togglePhraseBreak(togglePhraseBreak(frozen(before), 3), 3)).toEqual(before);
    expect(togglePhraseBreak(togglePhraseBreak(frozen(before), 7), 7)).toEqual(before);
  });

  it.each([
    ['entry 0', song(TWINKLE, [6, 11]), 0],
    ['a song without phrases', song(TWINKLE), 3],
    ['a song with empty phrases', song(TWINKLE, []), 3],
    ['an entry after the last phrase end', song(TWINKLE, [6]), 9],
    ['the entry right after the last phrase end', song(TWINKLE, [6]), 7],
    ['an entry that does not exist', song(TWINKLE, [6, 11]), 12],
    ['a negative index', song(TWINKLE, [6, 11]), -1],
  ])('returns the same song for %s', (_, before, index) => {
    const input = frozen(before);
    expect(togglePhraseBreak(input, index)).toBe(input);
    expect(canTogglePhraseBreak(input, index)).toBe(false);
  });

  it('can toggle at a phrase start and inside a phrase', () => {
    const input = frozen(song(TWINKLE, [6, 11]));
    expect([1, 3, 6, 7, 8, 11].map((i) => canTogglePhraseBreak(input, i))).toEqual(
      Array(6).fill(true),
    );
  });
});

describe('setPhraseLines', () => {
  it.each([
    [
      ['Twinkle twinkle', 'little star, How I wonder'],
      [3, 11],
    ],
    [['Twinkle twinkle little star, How I wonder'], [11]],
    [
      ['Twinkle twinkle little star,', 'How I', 'wonder'],
      [6, 9, 11],
    ],
    [
      ['Twinkle twinkle', 'little star,', 'How I wonder'],
      [3, 6, 11],
    ],
  ])('%j → %j', (lines, phrases) => {
    expect(setPhraseLines(frozen(song(TWINKLE, [6, 11])), lines).phrases).toEqual(phrases);
  });

  it('gives back the phrases its own text was made from', () => {
    const before = song(TWINKLE, [6, 11]);
    expect(setPhraseLines(frozen(before), phraseText(before).split('\n'))).toEqual(before);
  });

  it('ends the last phrase on the last non-rest note, with or without a syllable', () => {
    expect(setPhraseLines(song(['a', 'b', null, REST]), ['a', 'b']).phrases).toEqual([0, 2]);
  });

  it('ignores lines past the last word', () => {
    expect(setPhraseLines(song(['a', 'b']), ['a', 'b', 'c']).phrases).toEqual([0, 1]);
  });

  it('never repeats an entry (a chord split between lines)', () => {
    expect(setPhraseLines(song(['a', ['b', 'c'], 'd']), ['a b', 'c', 'd']).phrases).toEqual([1, 2]);
  });

  it('gives one phrase for a song without syllables', () => {
    expect(setPhraseLines(song([null, null], [0, 1]), ['', '']).phrases).toEqual([1]);
  });

  it('returns the same song when it has no non-rest notes', () => {
    const input = frozen(song([REST], [0]));
    expect(setPhraseLines(input, ['a'])).toBe(input);
  });
});

describe('detectPhrases', () => {
  it('ends a phrase at the last syllable of each line, rests skipped', () => {
    const lines = [
      ['Twin -', 'kle', 'twin -', 'kle', 'lit -', 'tle', 'star,'],
      ['How', 'I', 'won -', 'der'],
    ];
    expect(detectPhrases(frozen(song(TWINKLE)), lines)).toEqual([6, 11]);
  });

  it('also ends one after punctuation once it holds 20 characters, not at a line end', () => {
    const line = [
      'Kis -',
      'ka -',
      'rá -',
      'csony,',
      'nagy -',
      'ka -',
      'rá -',
      'csony,',
      'ki -',
      'sült-',
      'e',
      'már',
    ];
    expect(detectPhrases(song(Array(12).fill(null)), [line])).toEqual([7, 11]);
  });

  it('stops at the first line that runs past the last note', () => {
    expect(
      detectPhrases(song([null, null, null, null]), [
        ['a', 'b'],
        ['c', 'd', 'e'],
      ]),
    ).toEqual([1]);
  });

  it('skips lines without syllables', () => {
    expect(detectPhrases(song([null, null, null]), [['a'], [], ['b', 'c']])).toEqual([0, 2]);
  });

  it('never repeats an entry (two lines ending in one chord)', () => {
    expect(detectPhrases(song([null, [null, null]]), [['a', 'b'], ['c']])).toEqual([1]);
  });

  it('gives no phrases for no lines', () => {
    expect(detectPhrases(song([null]), [])).toEqual([]);
  });
});

describe('applyLyricsAndPhrases', () => {
  const SIX: Spec[] = [null, null, REST, null, null, null];

  it('applies the lyrics and detects phrases when the song has none', () => {
    const before = song(SIX);
    const result = applyLyricsAndPhrases(frozen(before), 'ég a gyertya\nég', 'hu');
    expect(result).toEqual({
      ...applyLyrics(before, 'ég a gyertya\nég', 'hu'),
      phrases: [4, 5],
    });
  });

  it('treats empty phrases as none', () => {
    const result = applyLyricsAndPhrases(frozen(song(SIX, [])), 'ég a gyertya\nég', 'hu');
    expect(result.phrases).toEqual([4, 5]);
  });

  it('keeps the phrases a song already has', () => {
    const result = applyLyricsAndPhrases(frozen(song(SIX, [1, 5])), 'ég a gyertya\nég', 'hu');
    expect(result).toEqual({ ...applyLyrics(song(SIX, [1, 5]), 'ég a gyertya\nég', 'hu') });
    expect(result.phrases).toEqual([1, 5]);
  });

  it('leaves no phrases key when none are detected', () => {
    const result = applyLyricsAndPhrases(frozen(song([null, null], [])), 'ég a gyertya', 'hu');
    expect(Object.hasOwn(result, 'phrases')).toBe(false);
    expect(result.entries.map((e) => e.notes[0].lyrics)).toEqual(['ég', 'a']);
  });

  it.each(['', '  ', '\n\n'])('returns the same song for blank text (%j)', (text) => {
    const input = frozen(song(SIX));
    expect(applyLyricsAndPhrases(input, text, 'hu')).toBe(input);
  });
});

describe('splitPhraseLine (Enter)', () => {
  it('breaks at the last space before the cursor on its line', () => {
    expect(splitPhraseLine(TWINKLE_TEXT, 18)).toEqual({
      text: 'Twinkle twinkle\nlittle star,\nHow I wonder',
      cursor: 16,
    });
    expect(splitPhraseLine(TWINKLE_TEXT, 16)).toEqual({
      text: 'Twinkle twinkle\nlittle star,\nHow I wonder',
      cursor: 16,
    });
    expect(splitPhraseLine(TWINKLE_TEXT, 39)).toEqual({
      text: 'Twinkle twinkle little star,\nHow I\nwonder',
      cursor: 35,
    });
  });

  it('else at the first space after it on its line', () => {
    expect(splitPhraseLine(TWINKLE_TEXT, 0)).toEqual({
      text: 'Twinkle\ntwinkle little star,\nHow I wonder',
      cursor: 8,
    });
    expect(splitPhraseLine('a b\ncd ef', 5)).toEqual({ text: 'a b\ncd\nef', cursor: 7 });
  });

  it.each([
    ['at the end of a line', TWINKLE_TEXT, 28],
    ['at the start of a later line', TWINKLE_TEXT, 29],
    ['on a line of one word', 'Hello', 2],
    ['when the only space after is on a later line', 'Hello\nfoo bar', 2],
    ['in empty text', '', 0],
  ])('does nothing %s', (_, text, pos) => {
    expect(splitPhraseLine(text, pos)).toBeNull();
  });
});

describe('joinPhraseLine (Backspace)', () => {
  it('joins the cursor’s line to the one before, with a space', () => {
    const text = 'Twinkle twinkle\nlittle star,\nHow I wonder';
    expect(joinPhraseLine(text, 20)).toEqual({
      text: 'Twinkle twinkle little star,\nHow I wonder',
      cursor: 15,
    });
    expect(joinPhraseLine(text, 16)).toEqual({
      text: 'Twinkle twinkle little star,\nHow I wonder',
      cursor: 15,
    });
    expect(joinPhraseLine(text, text.length)).toEqual({
      text: 'Twinkle twinkle\nlittle star, How I wonder',
      cursor: 28,
    });
  });

  it.each([
    ['on the first line', TWINKLE_TEXT, 5],
    ['at the very start', TWINKLE_TEXT, 0],
    ['in one-line text', 'Hello', 5],
    ['in empty text', '', 0],
  ])('does nothing %s', (_, text, pos) => {
    expect(joinPhraseLine(text, pos)).toBeNull();
  });
});
