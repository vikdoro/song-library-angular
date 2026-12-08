// Milestone 2, feature 14 "Create and delete songs": a new song's document and its key.
// slugifyKey carries the old app's tests/songStore.test.ts "slugifyKey" case; uniqueKey and
// newSong carry its "createSong" cases (draft document, -2/-3 suffixes).
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { newSong, slugifyKey, uniqueKey } from './new-song';
import { validateSong } from './validate-song';

describe('slugifyKey', () => {
  // Old songStore.test.ts: "matches existing key style"
  it('matches the existing key style', () => {
    expect(slugifyKey('Átalmennek én a Tiszán')).toBe('atalmennek-en-a-tiszan');
    expect(slugifyKey("  Lavender's Blue! ")).toBe('lavenders-blue');
    expect(slugifyKey('God Save the Queen/King')).toBe('god-save-the-queen-king');
  });

  it('gives the demo songs their keys from their titles', () => {
    expect(slugifyKey('Tavaszi szél vizet áraszt')).toBe('tavaszi-szel-vizet-araszt');
    expect(slugifyKey('Mennyből az angyal')).toBe('mennybol-az-angyal');
    expect(slugifyKey('Én elmentem a vásárba félpénzzel')).toBe('en-elmentem-a-vasarba-felpenzzel');
    expect(slugifyKey('Twinkle, Twinkle, Little Star')).toBe('twinkle-twinkle-little-star');
  });

  it('drops the Hungarian double-acute accents and the typographic apostrophe', () => {
    expect(slugifyKey('Őszi ŰRHAJÓ')).toBe('oszi-urhajo');
    expect(slugifyKey('Rock’n’roll')).toBe('rocknroll');
  });

  it('gives an empty string when nothing usable is left', () => {
    expect(slugifyKey('')).toBe('');
    expect(slugifyKey('  !!! ')).toBe('');
    expect(slugifyKey('さくら')).toBe('');
  });
});

describe('uniqueKey', () => {
  it('keeps a free key as it is', () => {
    expect(uniqueKey('amazing-grace', ['canon', 'ode-to-joy'])).toBe('amazing-grace');
    expect(uniqueKey('amazing-grace', [])).toBe('amazing-grace');
  });

  // Old songStore.test.ts: "canon" taken gives "canon-2", then "canon-3"
  it('adds -2, -3, … until the key is free', () => {
    expect(uniqueKey('canon', ['canon'])).toBe('canon-2');
    expect(uniqueKey('canon', ['canon', 'canon-2'])).toBe('canon-3');
    expect(uniqueKey('canon', ['canon', 'canon-2', 'canon-3', 'canon-5'])).toBe('canon-4');
  });

  it('only counts exact matches as taken', () => {
    expect(uniqueKey('canon', ['canon-new', 'Canon', 'canon-2'])).toBe('canon');
  });

  it('uses "song" for an empty base', () => {
    expect(uniqueKey('', [])).toBe('song');
    expect(uniqueKey('', ['song'])).toBe('song-2');
  });

  it('accepts any iterable and leaves it unchanged', () => {
    const taken = new Set(['canon']);
    expect(uniqueKey('canon', taken)).toBe('canon-2');
    expect([...taken]).toEqual(['canon']);
  });
});

describe('newSong', () => {
  // Old songStore.test.ts: "creates a draft song file"
  it("is the old app's draft document, with the title trimmed", () => {
    expect(newSong('  Amazing Grace ')).toEqual({
      title: 'Amazing Grace',
      key: 'amazing-grace',
      time: '4/4',
      isChristmas: false,
      published: false,
      entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
    });
  });

  it('keeps the property order of the old document', () => {
    expect(Object.keys(newSong('Canon'))).toEqual([
      'title',
      'key',
      'time',
      'isChristmas',
      'published',
      'entries',
    ]);
  });

  it('falls back to the key "song" when the title gives no key', () => {
    expect(newSong('さくら')).toMatchObject({ title: 'さくら', key: 'song' });
  });

  it('makes a Hungarian key from a Hungarian title', () => {
    expect(newSong('Tavaszi szél').key).toBe('tavaszi-szel');
  });

  it('hands out a new object each time', () => {
    const a = newSong('Canon');
    const b = newSong('Canon');
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
    expect(a.entries).not.toBe(b.entries);
  });

  it('validates with no errors and no warnings, so it can be saved as it is', () => {
    expect(validateSong(newSong('Amazing Grace'))).toEqual({ errors: [], warnings: [] });
  });
});
