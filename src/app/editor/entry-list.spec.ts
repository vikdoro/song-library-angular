// Milestone 2, feature 7 "Insert and delete entries": the pure entry-list edits.
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
import type { Entry, Song } from '../music/types';
import { deleteEntry, insertEntry, restEntry } from './entry-list';

const REST: Entry = { notes: [{ note: 'rest', time: 'fourthRest' }] };

/** Entry `i` carries the lyric `e<i>`, so moved entries can be told apart. */
const entry = (i: number): Entry => ({ notes: [{ note: 'c1', time: 'fourth', lyrics: `e${i}` }] });

/** A song of `count` labelled entries, with `phrases` when given. */
function song(count: number, phrases?: number[]): Song {
  return {
    title: 'T',
    key: 't',
    time: '4/4',
    isChristmas: false,
    published: true,
    tags: ['a'],
    ...(phrases ? { phrases } : {}),
    entries: Array.from({ length: count }, (_, i) => entry(i)),
  };
}

/** The labels of the entries, with `rest` for a rest. */
const labels = (s: Song) => s.entries.map((e) => e.notes[0].lyrics ?? e.notes[0].note);

/** Every field of the song but its entries. */
const fields = (s: Song): Partial<Song> => {
  const copy: Partial<Song> = { ...s };
  delete copy.entries;
  return copy;
};

describe('restEntry', () => {
  it('is a quarter rest with nothing else set', () => {
    expect(restEntry()).toEqual(REST);
    expect(Object.keys(restEntry())).toEqual(['notes']);
  });

  it('is a new object every time', () => {
    const a = restEntry();
    expect(restEntry()).not.toBe(a);
    expect(restEntry().notes).not.toBe(a.notes);
    expect(restEntry().notes[0]).not.toBe(a.notes[0]);
  });
});

describe('insertEntry', () => {
  it.each([
    [0, ['rest', 'e0', 'e1', 'e2']],
    [1, ['e0', 'rest', 'e1', 'e2']],
    [2, ['e0', 'e1', 'rest', 'e2']],
    [3, ['e0', 'e1', 'e2', 'rest']],
  ])('inserts a quarter rest before entry %s (3 appends)', (index, expected) => {
    const result = insertEntry(song(3), index);
    expect(labels(result)).toEqual(expected);
    expect(result.entries[index]).toEqual(REST);
  });

  it('returns a new song and never changes the given one', () => {
    const given = song(3, [1, 2]);
    const before = structuredClone(given);
    const result = insertEntry(given, 1);
    expect(result).not.toBe(given);
    expect(result.entries).not.toBe(given.entries);
    expect(given).toEqual(before);
  });

  it('keeps the other entries and fields as they are', () => {
    const given = song(3);
    const result = insertEntry(given, 1);
    expect(result.entries[0]).toBe(given.entries[0]);
    expect(result.entries[2]).toBe(given.entries[1]);
    expect(result.entries[3]).toBe(given.entries[2]);
    expect(fields(result)).toEqual(fields(given));
  });

  it.each([-1, 4, 1.5, Number.NaN])('returns the song itself for the index %s', (index) => {
    const given = song(3, [2]);
    expect(insertEntry(given, index)).toBe(given);
  });

  describe('phrases (the index of each phrase’s last entry)', () => {
    // Entries 0..9; phrases end at 2, 5 and 9: [0 1 2] [3 4 5] [6 7 8 9].
    const PHRASED = () => song(10, [2, 5, 9]);

    it.each([
      [0, [3, 6, 10]],
      [2, [3, 6, 10]], // inside the first phrase
      [3, [2, 6, 10]], // before a phrase start: the rest joins the phrase that starts there
      [5, [2, 6, 10]],
      [6, [2, 5, 10]],
      [9, [2, 5, 10]],
      [10, [2, 5, 9]], // appended after the last phrase end: no end moves
    ])('moves the ends at and after an insert at %s', (index, expected) => {
      expect(insertEntry(PHRASED(), index).phrases).toEqual(expected);
    });

    it('keeps every break on the same entries', () => {
      const given = PHRASED();
      const result = insertEntry(given, 4);
      const endLabels = (s: Song) => (s.phrases ?? []).map((p) => labels(s)[p]);
      expect(endLabels(result)).toEqual(endLabels(given));
    });

    it('leaves a song without phrases without them', () => {
      const result = insertEntry(song(3), 0);
      expect('phrases' in result).toBe(false);
    });

    it('leaves empty phrases empty', () => {
      expect(insertEntry(song(3, []), 0).phrases).toEqual([]);
    });

    it('never changes the given phrases array', () => {
      const given = PHRASED();
      const phrases = given.phrases;
      insertEntry(given, 0);
      expect(given.phrases).toBe(phrases);
      expect(phrases).toEqual([2, 5, 9]);
    });
  });
});

describe('deleteEntry', () => {
  it.each([
    [0, ['e1', 'e2', 'e3']],
    [1, ['e0', 'e2', 'e3']],
    [3, ['e0', 'e1', 'e2']],
  ])('removes entry %s', (index, expected) => {
    expect(labels(deleteEntry(song(4), index))).toEqual(expected);
  });

  it('returns a new song and never changes the given one', () => {
    const given = song(4, [1, 3]);
    const before = structuredClone(given);
    const result = deleteEntry(given, 2);
    expect(result).not.toBe(given);
    expect(result.entries).not.toBe(given.entries);
    expect(given).toEqual(before);
  });

  it('keeps the other entries and fields as they are', () => {
    const given = song(4);
    const result = deleteEntry(given, 1);
    expect(result.entries).toEqual([given.entries[0], given.entries[2], given.entries[3]]);
    expect(result.entries[0]).toBe(given.entries[0]);
    expect(fields(result)).toEqual(fields(given));
  });

  it.each([-1, 4, 1.5, Number.NaN])('returns the song itself for the index %s', (index) => {
    const given = song(4, [3]);
    expect(deleteEntry(given, index)).toBe(given);
  });

  it('never deletes the only entry', () => {
    const given = song(1, [0]);
    expect(deleteEntry(given, 0)).toBe(given);
  });

  describe('phrases (the index of each phrase’s last entry)', () => {
    // Entries 0..9; phrases end at 2, 5 and 9: [0 1 2] [3 4 5] [6 7 8 9].
    const PHRASED = () => song(10, [2, 5, 9]);

    it.each([
      [0, [1, 4, 8]],
      [1, [1, 4, 8]],
      [2, [1, 4, 8]], // a phrase's last entry: the entry before it ends the phrase now
      [3, [2, 4, 8]], // a phrase's first entry
      [4, [2, 4, 8]],
      [5, [2, 4, 8]],
      [6, [2, 5, 8]],
      [9, [2, 5, 8]], // the song's last entry
    ])('moves the ends at and after a delete at %s', (index, expected) => {
      expect(deleteEntry(PHRASED(), index).phrases).toEqual(expected);
    });

    it('keeps every other break on the same entries', () => {
      const given = PHRASED();
      const result = deleteEntry(given, 4);
      const endLabels = (s: Song) => (s.phrases ?? []).map((p) => labels(s)[p]);
      expect(endLabels(result)).toEqual(endLabels(given));
    });

    it('drops a one-entry phrase with its entry, merging nothing else', () => {
      // [0 1] [2] [3 4]: deleting entry 2 leaves [0 1] [2 3] (old 3 and 4).
      expect(deleteEntry(song(5, [1, 2, 4]), 2).phrases).toEqual([1, 3]);
    });

    it('drops an end that would move before the first entry', () => {
      // [0] [1 2]: deleting entry 0 leaves one phrase [0 1].
      expect(deleteEntry(song(3, [0, 2]), 0).phrases).toEqual([1]);
    });

    it('removes `phrases` when no end is left', () => {
      // One phrase [0] in a two-entry song (the rest after the last end belongs to no phrase).
      const result = deleteEntry(song(2, [0]), 0);
      expect(labels(result)).toEqual(['e1']);
      expect('phrases' in result).toBe(false);
    });

    it('leaves a song without phrases without them', () => {
      expect('phrases' in deleteEntry(song(3), 0)).toBe(false);
    });

    it('leaves empty phrases empty', () => {
      expect(deleteEntry(song(3, []), 0).phrases).toEqual([]);
    });

    it('never changes the given phrases array', () => {
      const given = PHRASED();
      const phrases = given.phrases;
      deleteEntry(given, 0);
      expect(given.phrases).toBe(phrases);
      expect(phrases).toEqual([2, 5, 9]);
    });
  });
});

describe('insertEntry and deleteEntry together', () => {
  it.each([0, 3, 5, 10])('an insert at %s undone by a delete there gives the song back', (i) => {
    const given = song(10, [2, 5, 9]);
    expect(deleteEntry(insertEntry(given, i), i)).toEqual(given);
  });
});
