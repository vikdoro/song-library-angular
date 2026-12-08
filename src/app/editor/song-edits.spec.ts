// Milestone 2, feature 9 "Song details": the pure edits of the song-level fields.
// Spec: docs/milestones/02-editor/09-song-details.md
import type { Song } from '../music/types';
import {
  chipList,
  hasChoice,
  hasTag,
  isTimeSignature,
  setBpm,
  setDefaultedFlag,
  setPublished,
  setRowLength,
  setTime,
  setTitle,
  toggleChoice,
  toggleTag,
} from './song-edits';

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

const BASE: Song = {
  title: 'Base',
  key: 'base',
  time: '4/4',
  isChristmas: false,
  published: true,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
};

const song = (extra: Partial<Song> = {}): Song => frozen({ ...BASE, ...extra });

describe('setTitle', () => {
  it('sets the title as typed, spaces and empty string included', () => {
    const s = song();
    expect(setTitle(s, ' New title ')).toEqual({ ...BASE, title: ' New title ' });
    expect(setTitle(s, '')).toEqual({ ...BASE, title: '' });
  });

  it('returns a new song and keeps the same entries array', () => {
    const s = song();
    const next = setTitle(s, 'X');
    expect(next).not.toBe(s);
    expect(next.entries).toBe(s.entries);
  });
});

describe('isTimeSignature / setTime', () => {
  it.each(['4/4', '3/4', '6/8', '12/8', '2/2', ' 3/4 ', '03/4'])('accepts %j', (value) => {
    expect(isTimeSignature(value)).toBe(true);
  });

  it.each(['', ' ', '3', '3/', '/4', '0/4', '3/0', '3 / 4', '3/4/4', 'a/b', '-3/4', '3.5/4', '¾'])(
    'rejects %j',
    (value) => {
      expect(isTimeSignature(value)).toBe(false);
      expect(setTime(song(), value)).toBeNull();
    },
  );

  it('sets the trimmed time', () => {
    expect(setTime(song(), '3/4')).toEqual({ ...BASE, time: '3/4' });
    expect(setTime(song(), ' 6/8 ')).toEqual({ ...BASE, time: '6/8' });
  });
});

describe('setRowLength', () => {
  it('sets a positive integer', () => {
    expect(setRowLength(song(), '6')).toEqual({ ...BASE, rowLength: 6 });
    expect(setRowLength(song({ rowLength: 3 }), ' 12 ')).toEqual({ ...BASE, rowLength: 12 });
  });

  it('removes the key for a blank value', () => {
    const next = setRowLength(song({ rowLength: 3 }), '');
    expect(next).toEqual(BASE);
    expect(next && 'rowLength' in next).toBe(false);
    expect(setRowLength(song({ rowLength: 3 }), '  ')).toEqual(BASE);
  });

  it.each(['0', '-2', '2.5', 'abc', '1e', 'NaN', 'Infinity'])('returns null for %j', (value) => {
    expect(setRowLength(song({ rowLength: 3 }), value)).toBeNull();
  });
});

describe('setBpm', () => {
  it('sets a positive number, fractions included', () => {
    expect(setBpm(song(), '90')).toEqual({ ...BASE, bpm: 90 });
    expect(setBpm(song({ bpm: 90 }), '72.5')).toEqual({ ...BASE, bpm: 72.5 });
  });

  it('removes the key for a blank value', () => {
    const next = setBpm(song({ bpm: 90 }), '');
    expect(next).toEqual(BASE);
    expect(next && 'bpm' in next).toBe(false);
  });

  it.each(['0', '-60', 'abc', 'Infinity'])('returns null for %j', (value) => {
    expect(setBpm(song({ bpm: 90 }), value)).toBeNull();
  });
});

describe('setPublished', () => {
  it('always writes the boolean', () => {
    expect(setPublished(song(), false)).toEqual({ ...BASE, published: false });
    expect(setPublished(song({ published: false }), true)).toEqual({ ...BASE, published: true });
  });
});

describe('setDefaultedFlag', () => {
  it('writes the value that differs from the default', () => {
    expect(setDefaultedFlag(song(), 'breakAfterBar', false, song())).toEqual({
      ...BASE,
      breakAfterBar: false,
    });
    expect(setDefaultedFlag(song(), 'parked', true, song())).toEqual({ ...BASE, parked: true });
  });

  it('leaves the default out when the saved version leaves it out', () => {
    const next = setDefaultedFlag(song({ breakAfterBar: false }), 'breakAfterBar', true, song());
    expect(next).toEqual(BASE);
    expect('breakAfterBar' in next).toBe(false);
    const parked = setDefaultedFlag(song({ parked: true }), 'parked', false, song());
    expect(parked).toEqual(BASE);
    expect('parked' in parked).toBe(false);
  });

  it('writes the default when the saved version writes it', () => {
    const saved = song({ breakAfterBar: true, parked: false });
    expect(setDefaultedFlag(song({ breakAfterBar: false }), 'breakAfterBar', true, saved)).toEqual({
      ...BASE,
      breakAfterBar: true,
    });
    expect(setDefaultedFlag(song({ parked: true }), 'parked', false, saved)).toEqual({
      ...BASE,
      parked: false,
    });
  });

  it('leaves the default out when the saved version has the other value', () => {
    const saved = song({ breakAfterBar: false });
    expect(setDefaultedFlag(song({ breakAfterBar: false }), 'breakAfterBar', true, saved)).toEqual(
      BASE,
    );
  });
});

describe('tags', () => {
  it('matches tags ignoring case', () => {
    const s = song({ tags: ['easy', 'Folk'] });
    expect(hasTag(s, 'Easy')).toBe(true);
    expect(hasTag(s, 'FOLK')).toBe(true);
    expect(hasTag(s, 'Children')).toBe(false);
    expect(hasTag(song(), 'Easy')).toBe(false);
  });

  it('appends a tag, creating the list', () => {
    expect(toggleTag(song(), 'Easy')).toEqual({ ...BASE, tags: ['Easy'] });
    expect(toggleTag(song({ tags: ['Folk'] }), 'Children')).toEqual({
      ...BASE,
      tags: ['Folk', 'Children'],
    });
  });

  it('removes every match ignoring case, keeping the order of the rest', () => {
    expect(toggleTag(song({ tags: ['Folk', 'easy', 'Children', 'EASY'] }), 'Easy')).toEqual({
      ...BASE,
      tags: ['Folk', 'Children'],
    });
  });

  it('leaves out an emptied list', () => {
    const next = toggleTag(song({ tags: ['Easy'] }), 'Easy');
    expect(next).toEqual(BASE);
    expect('tags' in next).toBe(false);
  });

  it('always returns a new array', () => {
    const s = song({ tags: ['Folk'] });
    const next = toggleTag(s, 'Easy');
    expect(next.tags).not.toBe(s.tags);
    expect(s.tags).toEqual(['Folk']);
  });
});

describe('origin and locale', () => {
  it('sets a value and replaces another one', () => {
    expect(toggleChoice(song(), 'origin', 'German')).toEqual({ ...BASE, origin: 'German' });
    expect(toggleChoice(song({ origin: 'German' }), 'origin', 'Irish')).toEqual({
      ...BASE,
      origin: 'Irish',
    });
    expect(toggleChoice(song({ locale: 'hu' }), 'locale', 'en')).toEqual({ ...BASE, locale: 'en' });
  });

  it('removes the value when it is picked again, ignoring case', () => {
    const next = toggleChoice(song({ origin: 'german' }), 'origin', 'German');
    expect(next).toEqual(BASE);
    expect('origin' in next).toBe(false);
    expect(toggleChoice(song({ locale: 'hu' }), 'locale', 'hu')).toEqual(BASE);
  });

  it('matches ignoring case', () => {
    expect(hasChoice(song({ origin: 'german' }), 'origin', 'German')).toBe(true);
    expect(hasChoice(song({ locale: 'hu' }), 'locale', 'en')).toBe(false);
    expect(hasChoice(song(), 'origin', 'German')).toBe(false);
  });
});

describe('chipList', () => {
  const KNOWN = ['Easy', 'Folk', 'Children'];

  it('is the known list when there is nothing extra', () => {
    expect(chipList(KNOWN, [])).toEqual(KNOWN);
    expect(chipList(KNOWN, [undefined, 'easy', 'FOLK', ''])).toEqual(KNOWN);
  });

  it('appends unknown values once, in order of first appearance', () => {
    expect(chipList(KNOWN, ['My tag', 'Japanese', 'my tag', '  ', 'Easy', 'Japanese'])).toEqual([
      ...KNOWN,
      'My tag',
      'Japanese',
    ]);
  });

  it('does not change its input', () => {
    const known = frozen(KNOWN);
    expect(chipList(known, frozen(['Other']))).toEqual([...KNOWN, 'Other']);
  });
});
