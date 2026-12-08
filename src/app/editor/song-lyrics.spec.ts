// Milestone 2, feature 11 "Apply, clear and shift lyrics": the song-wide lyric edits.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
import type { Song } from '../music/types';
import { applyLyrics, clearLyrics, shiftLyricsBackward, shiftLyricsForward } from './song-lyrics';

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

/**
 * Entries: 0 c, 1 a rest (with a lyric of its own), 2 the chord g + a, 3 d (bar end), 4 e.
 * The non-rest notes, in order: c, g, a, d, e.
 */
function song(lyrics: (string | undefined)[] = [], restLyric?: string): Song {
  const n = (i: number) => (lyrics[i] === undefined ? {} : { lyrics: lyrics[i] });
  return {
    title: 'Lyrics',
    key: 'lyrics',
    time: '4/4',
    isChristmas: false,
    published: true,
    entries: [
      { notes: [{ note: 'c', time: 'fourth', ...n(0) }] },
      {
        notes: [{ note: 'rest', time: 'fourthRest', ...(restLyric ? { lyrics: restLyric } : {}) }],
      },
      {
        notes: [
          { note: 'g', time: 'half', ...n(1) },
          { note: 'a', time: 'half', ...n(2) },
        ],
        startsRepeat: true,
      },
      { notes: [{ note: 'd', time: 'fourth', ...n(3) }], endsBar: true },
      { notes: [{ note: 'e', time: 'eighth', ...n(4) }] },
    ],
  };
}

/** The lyrics of the non-rest notes, in order (`undefined` when the key is missing). */
const noteLyrics = (s: Song) =>
  s.entries.flatMap((e) => e.notes.filter((n) => n.note !== 'rest').map((n) => n.lyrics));
const restLyric = (s: Song) => s.entries[1].notes[0].lyrics;
/** Every note of the song has no `lyrics` key, rather than `lyrics: undefined`. */
const noLyricsKeys = (s: Song) =>
  s.entries.every((e) => e.notes.every((n) => !Object.hasOwn(n, 'lyrics')));
const S = ['s0', 's1', 's2', 's3', 's4'];

describe('applyLyrics', () => {
  it('puts one syllable on each non-rest note, in order, chord notes one each', () => {
    const result = applyLyrics(frozen(song()), 'ég a gyertya', 'hu');
    expect(noteLyrics(result)).toEqual(['ég', 'a', 'gyer -', 'tya', undefined]);
  });

  it('removes the lyrics of the notes left over, as keys', () => {
    const result = applyLyrics(frozen(song(S)), 'ég a', 'hu');
    expect(noteLyrics(result)).toEqual(['ég', 'a', undefined, undefined, undefined]);
    expect(Object.hasOwn(result.entries[2].notes[1], 'lyrics')).toBe(false);
    expect(Object.hasOwn(result.entries[4].notes[0], 'lyrics')).toBe(false);
  });

  it('drops the syllables left over', () => {
    const result = applyLyrics(frozen(song()), 'egy kettő három négy öt hat', 'hu');
    expect(noteLyrics(result)).toEqual(['egy', 'ket -', 'tő', 'há -', 'rom']);
  });

  it('leaves rests alone, their lyrics included', () => {
    const result = applyLyrics(frozen(song([], 'rest')), 'ég a gyertya ég', 'hu');
    expect(restLyric(result)).toBe('rest');
    expect(result.entries[1]).toEqual(song([], 'rest').entries[1]);
  });

  it('joins the lines and skips the blank ones', () => {
    const result = applyLyrics(frozen(song()), 'ég\n\n   \n a gyertya\n', 'hu');
    expect(noteLyrics(result)).toEqual(['ég', 'a', 'gyer -', 'tya', undefined]);
  });

  it('splits with the language it is given', () => {
    expect(noteLyrics(applyLyrics(frozen(song()), 'The water is', 'en'))).toEqual([
      'The',
      'wa -',
      'ter',
      'is',
      undefined,
    ]);
    expect(noteLyrics(applyLyrics(frozen(song()), 'Kiskarácsony,', 'en'))).toEqual([
      'Kiskarác -',
      'sony,',
      undefined,
      undefined,
      undefined,
    ]);
    expect(noteLyrics(applyLyrics(frozen(song()), 'Kiskarácsony,', 'hu'))).toEqual([
      'Kis -',
      'ka -',
      'rá -',
      'csony,',
      undefined,
    ]);
  });

  it('keeps every other field of the song, the entries and the notes', () => {
    const before = song();
    const result = applyLyrics(frozen(before), 'ég a gyertya ég', 'hu');
    expect(result).toEqual({
      ...before,
      entries: before.entries.map((e, i) =>
        i === 1
          ? e
          : {
              ...e,
              notes: e.notes.map((n) => ({
                ...n,
                lyrics: { c: 'ég', g: 'a', a: 'gyer -', d: 'tya', e: 'ég' }[n.note as string],
              })),
            },
      ),
    });
  });

  it.each(['', '   ', '\n \n\t'])('returns the same song for blank text (%j)', (text) => {
    const before = frozen(song(S));
    expect(applyLyrics(before, text, 'hu')).toBe(before);
  });
});

describe('clearLyrics', () => {
  it('removes the lyrics key from every note, rests included', () => {
    const result = clearLyrics(frozen(song(S, 'rest')));
    expect(noLyricsKeys(result)).toBe(true);
  });

  it('keeps everything else', () => {
    const result = clearLyrics(frozen(song(S, 'rest')));
    expect(result).toEqual(song());
  });

  it('gives an equal song when there are no lyrics', () => {
    expect(clearLyrics(frozen(song()))).toEqual(song());
  });
});

describe('shiftLyricsForward', () => {
  it('moves each lyric one note on from the entry, which loses its own; the last is dropped', () => {
    const result = shiftLyricsForward(frozen(song(S)), 2);
    expect(noteLyrics(result)).toEqual(['s0', undefined, 's1', 's2', 's3']);
    expect(Object.hasOwn(result.entries[2].notes[0], 'lyrics')).toBe(false);
  });

  it('works from the first and the last entry', () => {
    expect(noteLyrics(shiftLyricsForward(frozen(song(S)), 0))).toEqual([
      undefined,
      's0',
      's1',
      's2',
      's3',
    ]);
    expect(noteLyrics(shiftLyricsForward(frozen(song(S)), 4))).toEqual([
      's0',
      's1',
      's2',
      's3',
      undefined,
    ]);
  });

  it('moves gaps along with the lyrics', () => {
    const result = shiftLyricsForward(frozen(song(['s0', undefined, 's2'])), 0);
    expect(noteLyrics(result)).toEqual([undefined, 's0', undefined, 's2', undefined]);
  });

  it('leaves rests and every other field alone', () => {
    const before = song(S, 'rest');
    const result = shiftLyricsForward(frozen(before), 0);
    expect(restLyric(result)).toBe('rest');
    expect(result.entries.map((e) => ({ ...e, notes: e.notes.map((n) => n.note) }))).toEqual(
      before.entries.map((e) => ({ ...e, notes: e.notes.map((n) => n.note) })),
    );
    expect(result.title).toBe(before.title);
  });

  it.each([1, -1, 5, 99])('returns the same song from a rest or a missing entry (%d)', (index) => {
    const before = frozen(song(S, 'rest'));
    expect(shiftLyricsForward(before, index)).toBe(before);
  });
});

describe('shiftLyricsBackward', () => {
  it('moves each lyric one note back onto the entry; the last note is left without', () => {
    const result = shiftLyricsBackward(frozen(song(S)), 2);
    expect(noteLyrics(result)).toEqual(['s0', 's2', 's3', 's4', undefined]);
    expect(Object.hasOwn(result.entries[4].notes[0], 'lyrics')).toBe(false);
  });

  it('works from the first and the last entry', () => {
    expect(noteLyrics(shiftLyricsBackward(frozen(song(S)), 0))).toEqual([
      's1',
      's2',
      's3',
      's4',
      undefined,
    ]);
    expect(noteLyrics(shiftLyricsBackward(frozen(song(S)), 4))).toEqual([
      's0',
      's1',
      's2',
      's3',
      undefined,
    ]);
  });

  it('is undone by a forward shift from the same entry, except the dropped last lyric', () => {
    const back = shiftLyricsBackward(frozen(song(S)), 3);
    expect(noteLyrics(shiftLyricsForward(frozen(back), 3))).toEqual([
      's0',
      's1',
      's2',
      undefined,
      's4',
    ]);
  });

  it('leaves rests alone', () => {
    expect(restLyric(shiftLyricsBackward(frozen(song(S, 'rest')), 0))).toBe('rest');
  });

  it.each([1, -1, 5, 99])('returns the same song from a rest or a missing entry (%d)', (index) => {
    const before = frozen(song(S, 'rest'));
    expect(shiftLyricsBackward(before, index)).toBe(before);
  });
});
