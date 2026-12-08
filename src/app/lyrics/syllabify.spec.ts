// Milestone 2, feature 11 "Apply, clear and shift lyrics": the syllabifier, ported with the old
// tests/syllabify.test.ts, unchanged in meaning.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
import { lyricsLangFor, lyricsLineToSyllables, syllabifyHuWord } from './syllabify';

const HU_WORDS: [string, string[]][] = [
  ['Kiskarácsony,', ['Kis', 'ka', 'rá', 'csony,']],
  ['nagykarácsony,', ['nagy', 'ka', 'rá', 'csony,']],
  ['kisült-e', ['ki', 'sült-', 'e']],
  ['kirje-kirje', ['kir', 'je-', 'kir', 'je']],
  ['kisdedecske,', ['kis', 'de', 'decs', 'ke,']],
  ['anya', ['a', 'nya']],
  ['apa', ['a', 'pa']],
  ['ide', ['i', 'de']],
  ['fia', ['fi', 'a']],
  ['leányka', ['le', 'ány', 'ka']],
  ['Immánuel', ['Im', 'má', 'nu', 'el']],
  ['ágyacska', ['á', 'gyacs', 'ka']],
  ['Mennyből', ['Menny', 'ből']],
  ['hosszú', ['hos', 'szú']],
  ['szentséges', ['szent', 'sé', 'ges']],
  ['egészség', ['e', 'gész', 'ség']],
  ['farsangi', ['far', 'san', 'gi']],
  ['napokban,', ['na', 'pok', 'ban,']],
  ['gyertya', ['gyer', 'tya']],
  ['csillag', ['csil', 'lag']],
  ['dzsungel', ['dzsun', 'gel']],
  ['bodza', ['bo', 'dza']],
  ['ég', ['ég']],
  ['Ó,', ['Ó,']],
  ['jöjj,', ['jöjj,']],
  ['hm', ['hm']],
  ['„Hull', ['„Hull']],
  ['(ó)', ['(ó)']],
  ['Csendes', ['Csen', 'des']],
  ['ÁGYACSKA', ['Á', 'GYACS', 'KA']],
];

describe('syllabifyHuWord', () => {
  for (const [word, expected] of HU_WORDS) {
    it(`splits ${word}`, () => {
      expect(syllabifyHuWord(word)).toEqual(expected);
    });
  }

  it('keeps every letter: joining the parts gives back the word', () => {
    for (const [word] of HU_WORDS) {
      expect(syllabifyHuWord(word).join('')).toBe(word);
    }
  });

  it('returns no syllables for an empty word', () => {
    expect(syllabifyHuWord('')).toEqual([]);
  });
});

describe('lyricsLineToSyllables (hu)', () => {
  it('marks mid-word syllables with " -" and keeps hard hyphens as they are', () => {
    expect(lyricsLineToSyllables('Kiskarácsony, nagykarácsony, kisült-e már', 'hu')).toEqual([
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
    ]);
  });

  it('splits single-letter edge syllables that dictionary hyphenation would keep', () => {
    expect(lyricsLineToSyllables('ugye anya', 'hu')).toEqual(['u -', 'gye', 'a -', 'nya']);
  });

  it('ignores extra and surrounding whitespace', () => {
    expect(lyricsLineToSyllables('  ég a\t gyertya  ', 'hu')).toEqual(['ég', 'a', 'gyer -', 'tya']);
  });

  it('returns no syllables for a blank line', () => {
    expect(lyricsLineToSyllables('', 'hu')).toEqual([]);
    expect(lyricsLineToSyllables('   ', 'hu')).toEqual([]);
  });
});

describe('lyricsLineToSyllables (en)', () => {
  it('keeps the existing English hyphenation output', () => {
    expect(lyricsLineToSyllables('The water is wide', 'en')).toEqual([
      'The',
      'wa -',
      'ter',
      'is',
      'wide',
    ]);
  });

  it('uses English patterns even for Hungarian text when told to', () => {
    expect(lyricsLineToSyllables('Kiskarácsony,', 'en')).toEqual(['Kiskarác -', 'sony,']);
  });

  it('does not split English words at hard hyphens', () => {
    expect(lyricsLineToSyllables('one-two', 'en')).toEqual(['one-two']);
  });

  it('returns no syllables for a blank line', () => {
    expect(lyricsLineToSyllables('  ', 'en')).toEqual([]);
  });

  // Added in the port: a longer line, as the old app's hyphen 1.14.1 patterns split it.
  it('splits a longer line as the old app did', () => {
    expect(
      lyricsLineToSyllables('Twinkle, twinkle, little star, how I wonder what you are', 'en'),
    ).toEqual([
      'Twin -',
      'kle,',
      'twin -',
      'kle,',
      'lit -',
      'tle',
      'star,',
      'how',
      'I',
      'won -',
      'der',
      'what',
      'you',
      'are',
    ]);
    expect(lyricsLineToSyllables('beautiful wonderful', 'en')).toEqual([
      'beau -',
      'ti -',
      'ful',
      'won -',
      'der -',
      'ful',
    ]);
  });
});

describe('lyricsLangFor', () => {
  it('prefers the song locale', () => {
    expect(lyricsLangFor('en', 'hu')).toBe('en');
    expect(lyricsLangFor('hu', 'en')).toBe('hu');
  });

  it('falls back to the route language when the song has no locale', () => {
    expect(lyricsLangFor(undefined, 'en')).toBe('en');
    expect(lyricsLangFor(undefined, 'hu')).toBe('hu');
  });

  it('ignores unknown values and defaults to Hungarian', () => {
    expect(lyricsLangFor('de', 'fr')).toBe('hu');
    expect(lyricsLangFor('de', 'en')).toBe('en');
    expect(lyricsLangFor(undefined, undefined)).toBe('hu');
  });
});
