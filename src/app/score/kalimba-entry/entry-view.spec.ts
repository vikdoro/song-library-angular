// Milestone 1, feature 7 "Entry rendering": the entry logic ported from KalimbaEntry.vue.
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
import { Entry, NoteName, NoteTime, ThumbNote } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import {
  activeNotes,
  displayNote,
  displayNumber,
  dotCount,
  entryLyrics,
  glissandoEnds,
  isGlissando,
  isInRulerSegment,
  isRest,
  leftThumbs,
  MIDDLE_C_INDEX,
  NOTATION_SRC,
  notationSrc,
  preloadNotation,
  restNotationSrc,
  rightThumbs,
} from './entry-view';

const n = (note: NoteName, time: NoteTime = 'fourth', lyrics?: string): ThumbNote =>
  lyrics === undefined ? { note, time } : { note, time, lyrics };
const e = (notes: ThumbNote[], extra: Partial<Entry> = {}): Entry => ({ notes, ...extra });
const names = (t: ThumbNote[]) => t.map((x) => x.note);

describe('entry view: rests and active notes', () => {
  it('treats an entry as a rest when it has no notes or its first note is a rest', () => {
    expect(isRest(e([]))).toBe(true);
    expect(isRest(e([n('rest', 'half')]))).toBe(true);
    expect(isRest(e([n('rest'), n('d')]))).toBe(true);
    expect(isRest(e([n('d'), n('rest')]))).toBe(false);
    expect(isRest(e([n('d')]))).toBe(false);
  });

  it('lists the played notes in entry order, without rests', () => {
    expect(activeNotes(e([n('d'), n('rest'), n('e')]))).toEqual(['d', 'e']);
    expect(activeNotes(e([]))).toEqual([]);
  });
});

describe('entry view: thumb sides', () => {
  it('puts tines left of middle C on the left thumb and the rest on the right', () => {
    expect(MIDDLE_C_INDEX).toBe(TINE_NOTES.indexOf('c'));
    for (const note of ['d2', 'b1', 'g1', 'e1', 'c1', 'a', 'f', 'd'] as NoteName[]) {
      expect(names(leftThumbs(e([n(note)])))).toEqual([note]);
      expect(rightThumbs(e([n(note)]))).toEqual([]);
    }
    for (const note of ['e', 'g', 'b', 'd1', 'f1', 'a1', 'c2', 'e2'] as NoteName[]) {
      expect(names(rightThumbs(e([n(note)])))).toEqual([note]);
      expect(leftThumbs(e([n(note)]))).toEqual([]);
    }
  });

  it('draws a solo middle C on the right unless middleCSide is left', () => {
    expect(names(rightThumbs(e([n('c')])))).toEqual(['c']);
    expect(leftThumbs(e([n('c')]))).toEqual([]);
    expect(names(rightThumbs(e([n('c')], { middleCSide: 'right' })))).toEqual(['c']);
    expect(names(leftThumbs(e([n('c')], { middleCSide: 'left' })))).toEqual(['c']);
    expect(rightThumbs(e([n('c')], { middleCSide: 'left' }))).toEqual([]);
  });

  it('puts middle C in a chord on the side opposite another note, so on both when both sides play', () => {
    expect(names(leftThumbs(e([n('c'), n('d')])))).toEqual(['d']);
    expect(names(rightThumbs(e([n('c'), n('d')])))).toEqual(['c']);
    expect(names(leftThumbs(e([n('c'), n('e')])))).toEqual(['c']);
    expect(names(rightThumbs(e([n('c'), n('e')])))).toEqual(['e']);
    expect(names(leftThumbs(e([n('c'), n('d'), n('e')])))).toEqual(['c', 'd']);
    expect(names(rightThumbs(e([n('c'), n('d'), n('e')])))).toEqual(['c', 'e']);
  });

  it('ignores rests and keeps entry order', () => {
    expect(names(rightThumbs(e([n('rest'), n('b'), n('e')])))).toEqual(['b', 'e']);
    expect(leftThumbs(e([]))).toEqual([]);
    expect(rightThumbs(e([]))).toEqual([]);
  });
});

describe('entry view: glissando', () => {
  it('is a glissando when a thumb plays two or more neighbouring tines', () => {
    expect(isGlissando([])).toBe(false);
    expect(isGlissando([n('e')])).toBe(false);
    expect(isGlissando([n('e'), n('g'), n('b')])).toBe(true);
    expect(isGlissando([n('g'), n('e')])).toBe(true);
    expect(isGlissando([n('d'), n('f'), n('a')])).toBe(true);
    expect(isGlissando([n('c'), n('e')])).toBe(true);
    expect(isGlissando([n('g'), n('d1')])).toBe(false);
    expect(isGlissando([n('e'), n('g'), n('d1')])).toBe(false);
  });

  it('returns the first and last tine in TINE_NOTES order', () => {
    expect(names(glissandoEnds([n('b'), n('e'), n('g')]))).toEqual(['e', 'b']);
    expect(names(glissandoEnds([n('d'), n('f'), n('a')]))).toEqual(['a', 'd']);
  });
});

describe('entry view: lyrics, ruler and labels', () => {
  it('takes the first non-empty lyric of a thumb', () => {
    expect(entryLyrics([n('e'), n('g', 'fourth', 'la'), n('b', 'fourth', 'li')])).toBe('la');
    expect(entryLyrics([n('e', 'fourth', '')])).toBeUndefined();
    expect(entryLyrics([n('e')])).toBeUndefined();
    expect(entryLyrics([])).toBeUndefined();
  });

  it('marks the ruler between middle C and each played tine, inclusive', () => {
    const marked = (active: string[]) =>
      TINE_NOTES.map((_, i) => i).filter((i) => isInRulerSegment(i, active));
    expect(marked(['d'])).toEqual([7, 8]);
    expect(marked(['g'])).toEqual([8, 9, 10]);
    expect(marked(['c1', 'e'])).toEqual([4, 5, 6, 7, 8, 9]);
    expect(marked(['c'])).toEqual([8]);
    expect(marked([])).toEqual([]);
    expect(marked(['rest'])).toEqual([]);
  });

  it('shows the letter in capitals, one dot per octave digit, and the number 1-7', () => {
    expect(['c', 'c1', 'd2', 'a', 'b1'].map(displayNote)).toEqual(['C', 'C', 'D', 'A', 'B']);
    expect(['c', 'c1', 'e2', 'g'].map(dotCount)).toEqual([0, 1, 2, 0]);
    expect(['c', 'd', 'e', 'f', 'g', 'a', 'b', 'b1', 'c2'].map(displayNumber)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '7',
      '1',
    ]);
    expect(displayNumber('rest')).toBe('');
  });
});

describe('entry view: notation images', () => {
  const files: Record<NoteTime, string> = {
    full: 'full',
    half: 'half',
    dottedHalf: 'dotted-half',
    fourth: 'fourth',
    dottedFourth: 'dotted-fourth',
    eighth: 'eighth',
    dottedEighth: 'dotted-eighth',
    sixteenth: 'sixteenth',
    halfRest: 'half-rest',
    dottedHalfRest: 'dotted-half-rest',
    fourthRest: 'fourth-rest',
    dottedFourthRest: 'dotted-fourth-rest',
    eighthRest: 'eighth-rest',
  };

  it('maps every note time to its SVG under notation/', () => {
    const expected = Object.fromEntries(
      Object.entries(files).map(([time, file]) => [time, `notation/${file}.svg`]),
    );
    expect(NOTATION_SRC).toEqual(expected);
    for (const [time, src] of Object.entries(expected)) expect(notationSrc(time)).toBe(src);
    expect(notationSrc('bogus')).toBeNull();
  });

  it("draws a rest with the rest sign of its first note's time, as the old restTimeMap", () => {
    const rest = (time: NoteTime) => restNotationSrc(e([n('rest', time)]));
    expect(rest('half')).toBe('notation/half-rest.svg');
    expect(rest('dottedHalf')).toBe('notation/dotted-half-rest.svg');
    expect(rest('fourth')).toBe('notation/fourth-rest.svg');
    expect(rest('dottedFourth')).toBe('notation/dotted-fourth-rest.svg');
    expect(rest('eighth')).toBe('notation/eighth-rest.svg');
    expect(rest('halfRest')).toBe('notation/half-rest.svg');
    expect(rest('dottedHalfRest')).toBe('notation/dotted-half-rest.svg');
    expect(rest('fourthRest')).toBe('notation/fourth-rest.svg');
    expect(rest('dottedFourthRest')).toBe('notation/dotted-fourth-rest.svg');
    expect(rest('eighthRest')).toBe('notation/eighth-rest.svg');
    // No rest sign for these: the old map falls back to the note image.
    expect(rest('full')).toBe('notation/full.svg');
    expect(rest('dottedEighth')).toBe('notation/dotted-eighth.svg');
    expect(rest('sixteenth')).toBe('notation/sixteenth.svg');
    expect(restNotationSrc(e([]))).toBeNull();
  });

  it('preloads each notation image once and reuses them on later calls', () => {
    const images = preloadNotation();
    expect(images.map((img) => img.getAttribute('src')).sort()).toEqual(
      Object.values(files)
        .map((f) => `notation/${f}.svg`)
        .sort(),
    );
    expect(preloadNotation()).toBe(images);
  });
});
