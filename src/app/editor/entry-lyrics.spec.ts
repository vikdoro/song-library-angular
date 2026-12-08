// Milestone 2, feature 10 "Inline lyrics": an entry's syllable.
// Spec: docs/milestones/02-editor/10-inline-lyrics.md
import type { Entry } from '../music/types';
import { entrySyllable, setEntrySyllable } from './entry-lyrics';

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

describe('entrySyllable', () => {
  it('is the lyrics of the first note that has any', () => {
    const chord: Entry = {
      notes: [
        { note: 'c', time: 'half' },
        { note: 'e', time: 'half', lyrics: 'chord' },
        { note: 'g', time: 'half', lyrics: 'other' },
      ],
    };
    expect(entrySyllable(chord)).toBe('chord');
    expect(entrySyllable({ notes: [{ note: 'c', time: 'fourth', lyrics: 'far -' }] })).toBe(
      'far -',
    );
  });

  it('skips empty lyrics and is "" without any', () => {
    expect(
      entrySyllable({
        notes: [
          { note: 'c', time: 'half', lyrics: '' },
          { note: 'e', time: 'half', lyrics: 'la' },
        ],
      }),
    ).toBe('la');
    expect(entrySyllable({ notes: [{ note: 'c', time: 'fourth' }] })).toBe('');
    expect(entrySyllable({ notes: [{ note: 'rest', time: 'fourthRest' }] })).toBe('');
    expect(entrySyllable({ notes: [] })).toBe('');
  });

  it('keeps whitespace as stored', () => {
    expect(entrySyllable({ notes: [{ note: 'c', time: 'fourth', lyrics: 'far ' }] })).toBe('far ');
  });
});

describe('setEntrySyllable', () => {
  const chord: Entry = frozen({
    endsBar: true,
    notes: [
      { note: 'c', time: 'half' },
      { note: 'e', time: 'half', lyrics: 'old' },
    ],
  });

  it('sets the syllable on every note, keeping the rest of the entry', () => {
    expect(setEntrySyllable(chord, 'far -')).toEqual({
      endsBar: true,
      notes: [
        { note: 'c', time: 'half', lyrics: 'far -' },
        { note: 'e', time: 'half', lyrics: 'far -' },
      ],
    });
  });

  it('removes the lyrics key for undefined and for ""', () => {
    for (const syllable of [undefined, '']) {
      const next = setEntrySyllable(chord, syllable);
      expect(next).toEqual({
        endsBar: true,
        notes: [
          { note: 'c', time: 'half' },
          { note: 'e', time: 'half' },
        ],
      });
      expect(next.notes.every((n) => !('lyrics' in n))).toBe(true);
    }
  });

  it('works on a rest, as the old editor did', () => {
    expect(
      setEntrySyllable(frozen({ notes: [{ note: 'rest', time: 'fourthRest' }] }), 'la'),
    ).toEqual({ notes: [{ note: 'rest', time: 'fourthRest', lyrics: 'la' }] });
  });

  it('returns a new entry and never changes the given one', () => {
    const next = setEntrySyllable(chord, 'x');
    expect(next).not.toBe(chord);
    expect(chord.notes[1].lyrics).toBe('old');
  });

  it('stores the text as given (finalizing is the caller’s job)', () => {
    expect(setEntrySyllable(chord, 'far ').notes[0].lyrics).toBe('far ');
  });
});
