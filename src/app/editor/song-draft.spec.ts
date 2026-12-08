// Milestone 2, feature 3 "Edit mode and entry selection": the draft model.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import type { Song } from '../music/types';
import { SCORE_FIXTURES } from '../score/score-page/score-page.fixtures';
import { sameSong, SongDraft } from './song-draft';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES; // 24 and 6 entries

/** A fresh deep copy, so no test can change the shared fixtures. */
const copy = (song: Song): Song => structuredClone(song);

/** The song without its entries from `from` on. */
const dropFrom = (from: number) => (song: Song) => ({
  ...song,
  entries: song.entries.slice(0, from),
});

describe('SongDraft: the copy', () => {
  it('starts as a deep copy of the song, keeping the original as given', () => {
    const original = copy(fixtureOne);
    const draft = new SongDraft(original);
    expect(draft.original).toBe(original);
    expect(draft.song()).toEqual(original);
    expect(draft.song()).not.toBe(original);
    expect(draft.song().entries).not.toBe(original.entries);
    expect(draft.song().entries[0]).not.toBe(original.entries[0]);
    expect(draft.song().entries[0].notes[0]).not.toBe(original.entries[0].notes[0]);
    expect(draft.song().verses).not.toBe(original.verses);
  });

  it('never changes the original when the draft changes', () => {
    const original = copy(fixtureOne);
    const before = copy(original);
    const draft = new SongDraft(original);
    draft.update((song) => ({ ...song, title: 'Changed', entries: song.entries.slice(1) }));
    expect(draft.song().title).toBe('Changed');
    expect(original).toEqual(before);
  });

  it('starts with nothing selected', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    expect(draft.selectedIndex()).toBeNull();
    expect(draft.selectedEntry()).toBeUndefined();
    expect(draft.entryCount()).toBe(6);
  });
});

describe('SongDraft: select', () => {
  it('selects an entry by index and exposes it', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(2);
    expect(draft.selectedIndex()).toBe(2);
    expect(draft.selectedEntry()).toEqual(fixtureTwo.entries[2]);
    draft.select(0);
    expect(draft.selectedIndex()).toBe(0);
    draft.select(5);
    expect(draft.selectedIndex()).toBe(5);
  });

  it.each([-1, 6, 100, 1.5, Number.NaN])('ignores the invalid index %s', (index) => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(3);
    draft.select(index);
    expect(draft.selectedIndex()).toBe(3);
  });

  it('ignores an invalid index with nothing selected', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(6);
    expect(draft.selectedIndex()).toBeNull();
  });

  it('clears the selection', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(4);
    draft.clearSelection();
    expect(draft.selectedIndex()).toBeNull();
    expect(draft.selectedEntry()).toBeUndefined();
  });
});

describe('SongDraft: previous and next', () => {
  it('steps one entry at a time', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(2);
    draft.selectNext();
    expect(draft.selectedIndex()).toBe(3);
    draft.selectPrevious();
    draft.selectPrevious();
    expect(draft.selectedIndex()).toBe(1);
  });

  it('stops at the first entry', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(0);
    draft.selectPrevious();
    expect(draft.selectedIndex()).toBe(0);
  });

  it('stops at the last entry without adding one', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(5);
    draft.selectNext();
    expect(draft.selectedIndex()).toBe(5);
    expect(draft.entryCount()).toBe(6);
    expect(draft.song().entries.length).toBe(6);
  });

  it('does nothing with nothing selected', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.selectNext();
    expect(draft.selectedIndex()).toBeNull();
    draft.selectPrevious();
    expect(draft.selectedIndex()).toBeNull();
  });
});

describe('SongDraft: update', () => {
  it('replaces the draft with what the change returns', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    const seen: Song[] = [];
    draft.update((song) => {
      seen.push(song);
      return { ...song, title: 'New title' };
    });
    expect(seen).toHaveLength(1);
    expect(seen[0].title).toBe('Second Fixture');
    expect(draft.song().title).toBe('New title');
    expect(draft.song().entries).toEqual(fixtureTwo.entries);
  });

  it('keeps a selection that is still valid, and the selected entry follows the change', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(1);
    draft.update((song) => ({
      ...song,
      entries: song.entries.map((e, i) => (i === 1 ? { ...e, endsBar: true } : e)),
    }));
    expect(draft.selectedIndex()).toBe(1);
    expect(draft.selectedEntry()?.endsBar).toBe(true);
  });

  it('moves a selection past the end to the new last entry', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(5);
    draft.update(dropFrom(3));
    expect(draft.entryCount()).toBe(3);
    expect(draft.selectedIndex()).toBe(2);
    expect(draft.selectedEntry()).toEqual(fixtureTwo.entries[2]);
  });

  it('clears the selection when no entries are left', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(0);
    draft.update(dropFrom(0));
    expect(draft.entryCount()).toBe(0);
    expect(draft.selectedIndex()).toBeNull();
    expect(draft.selectedEntry()).toBeUndefined();
  });

  it('leaves no selection alone', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.update(dropFrom(2));
    expect(draft.selectedIndex()).toBeNull();
  });

  it('lets prev and next use the new entry count', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.update(dropFrom(4));
    draft.select(3);
    draft.selectNext();
    expect(draft.selectedIndex()).toBe(3);
    draft.update((song) => ({ ...song, entries: [...song.entries, ...song.entries] }));
    draft.selectNext();
    expect(draft.selectedIndex()).toBe(4);
  });
});

// Milestone 2, feature 5 "Save and reset": the saved version and `dirty`.
// Spec: docs/milestones/02-editor/05-save-and-reset.md

/** Entry 0 of the song with its first note changed to `note`. */
const firstNote = (note: 'c' | 'e') => (song: Song) => ({
  ...song,
  entries: [
    { ...song.entries[0], notes: [{ ...song.entries[0].notes[0], note }] },
    ...song.entries.slice(1),
  ],
});

describe('SongDraft: saved version and dirty', () => {
  it('starts clean, with the original as the saved version', () => {
    const original = copy(fixtureTwo);
    const draft = new SongDraft(original);
    expect(draft.saved()).toBe(original);
    expect(draft.dirty()).toBe(false);
  });

  it('is dirty after a change and clean again when the change is undone', () => {
    const draft = new SongDraft(copy(fixtureTwo)); // entry 0 is {c fourth}
    draft.update(firstNote('e'));
    expect(draft.dirty()).toBe(true);
    draft.update(firstNote('c'));
    expect(draft.dirty()).toBe(false);
  });

  it('is not dirty after an update that returns an equal copy', () => {
    const draft = new SongDraft(copy(fixtureOne));
    draft.update((song) => structuredClone(song));
    expect(draft.dirty()).toBe(false);
  });

  it('is not made dirty by selecting entries', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(3);
    draft.selectNext();
    draft.clearSelection();
    expect(draft.dirty()).toBe(false);
  });

  it('compares with the version passed to markSaved', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.update(firstNote('e'));
    const snapshot = draft.song();
    draft.markSaved(snapshot);
    expect(draft.saved()).toBe(snapshot);
    expect(draft.dirty()).toBe(false);
    // Going back to the original is now a change.
    draft.update(firstNote('c'));
    expect(draft.dirty()).toBe(true);
    draft.update(firstNote('e'));
    expect(draft.dirty()).toBe(false);
  });

  it('stays dirty when the draft changed after the snapshot that was saved', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.update(firstNote('e'));
    const snapshot = draft.song();
    draft.update((song) => ({ ...song, title: 'Changed while saving' }));
    draft.markSaved(snapshot);
    expect(draft.dirty()).toBe(true);
  });

  it('keeps the selection and the song when marked saved', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(2);
    draft.update(firstNote('e'));
    const song = draft.song();
    draft.markSaved(song);
    expect(draft.song()).toBe(song);
    expect(draft.selectedIndex()).toBe(2);
  });

  it('never changes the original', () => {
    const original = copy(fixtureTwo);
    const draft = new SongDraft(original);
    draft.update(firstNote('e'));
    draft.markSaved(draft.song());
    expect(original).toEqual(fixtureTwo);
  });
});

describe('sameSong', () => {
  it('is true for the same song and for a deep copy', () => {
    expect(sameSong(fixtureOne, fixtureOne)).toBe(true);
    expect(sameSong(fixtureOne, structuredClone(fixtureOne))).toBe(true);
  });

  it('ignores the order of object keys', () => {
    expect(sameSong({ a: 1, b: [{ x: 'y', z: true }] }, { b: [{ z: true, x: 'y' }], a: 1 })).toBe(
      true,
    );
  });

  it('treats a property set to undefined as missing', () => {
    expect(sameSong({ a: 1, parked: undefined }, { a: 1 })).toBe(true);
    expect(sameSong({ a: 1 }, { a: 1, notes: [{ note: 'c', lyrics: undefined }] })).toBe(false);
    expect(
      sameSong({ notes: [{ note: 'c', lyrics: undefined }] }, { notes: [{ note: 'c' }] }),
    ).toBe(true);
  });

  it('sees any changed, added or removed value', () => {
    expect(sameSong(fixtureTwo, firstNote('e')(fixtureTwo))).toBe(false);
    expect(sameSong({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameSong({ a: 1 }, { a: 1, b: false })).toBe(false);
    expect(sameSong({ a: 1, b: false }, { a: 1 })).toBe(false);
    expect(sameSong({ a: '1' }, { a: 1 })).toBe(false);
    expect(sameSong({ a: null }, { a: undefined })).toBe(false);
  });

  it('compares arrays in order and by length', () => {
    expect(sameSong([1, 2], [1, 2])).toBe(true);
    expect(sameSong([1, 2], [2, 1])).toBe(false);
    expect(sameSong([1, 2], [1, 2, 3])).toBe(false);
    expect(sameSong([], {})).toBe(false);
    expect(sameSong({}, [])).toBe(false);
    expect(sameSong([undefined], [])).toBe(false);
  });

  it('compares primitives and null', () => {
    expect(sameSong(null, null)).toBe(true);
    expect(sameSong(null, {})).toBe(false);
    expect(sameSong('a', 'a')).toBe(true);
    expect(sameSong(1, 1)).toBe(true);
    expect(sameSong(true, false)).toBe(false);
  });
});

// Milestone 2, feature 7 "Insert and delete entries": insert, delete and the panel's "next".
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md

const QUARTER_REST = { notes: [{ note: 'rest', time: 'fourthRest' }] };
/** The first note of each entry (fixture two: c, e, g, d1, e1, c1), `rest` for a rest. */
const firstNotes = (draft: SongDraft) => draft.song().entries.map((e) => e.notes[0].note);

describe('SongDraft: insertEntry', () => {
  it('inserts a quarter rest before the index and selects it', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.insertEntry(2);
    expect(firstNotes(draft)).toEqual(['c', 'e', 'rest', 'g', 'd1', 'e1', 'c1']);
    expect(draft.song().entries[2]).toEqual(QUARTER_REST);
    expect(draft.entryCount()).toBe(7);
    expect(draft.selectedIndex()).toBe(2);
    expect(draft.selectedEntry()).toEqual(QUARTER_REST);
  });

  it('appends at entryCount and selects the new last entry', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(1);
    draft.insertEntry(6);
    expect(firstNotes(draft)).toEqual(['c', 'e', 'g', 'd1', 'e1', 'c1', 'rest']);
    expect(draft.selectedIndex()).toBe(6);
  });

  it('selects the new entry whatever was selected before', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(4);
    draft.insertEntry(0);
    expect(draft.selectedIndex()).toBe(0);
  });

  it('moves the phrase ends with their entries', () => {
    const draft = new SongDraft({ ...copy(fixtureTwo), phrases: [2, 5] });
    draft.insertEntry(1);
    expect(draft.song().phrases).toEqual([3, 6]);
  });

  it.each([-1, 7, 1.5, Number.NaN])('ignores the invalid index %s', (index) => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(3);
    const before = draft.song();
    draft.insertEntry(index);
    expect(draft.song()).toBe(before);
    expect(draft.selectedIndex()).toBe(3);
  });

  it('makes the draft dirty, and a delete of the new entry makes it clean again', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.insertEntry(3);
    expect(draft.dirty()).toBe(true);
    draft.deleteEntry(3);
    expect(draft.dirty()).toBe(false);
  });

  it('never changes the original', () => {
    const original = copy(fixtureTwo);
    const draft = new SongDraft(original);
    draft.insertEntry(0);
    expect(original).toEqual(fixtureTwo);
  });
});

describe('SongDraft: deleteEntry', () => {
  it('removes the entry', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.deleteEntry(2);
    expect(firstNotes(draft)).toEqual(['c', 'e', 'd1', 'e1', 'c1']);
    expect(draft.entryCount()).toBe(5);
    expect(draft.dirty()).toBe(true);
  });

  it('leaves nothing selected when nothing was', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.deleteEntry(2);
    expect(draft.selectedIndex()).toBeNull();
  });

  it('keeps the selection on the same entry when an earlier one goes', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(4); // e1
    draft.deleteEntry(1);
    expect(draft.selectedIndex()).toBe(3);
    expect(draft.selectedEntry()?.notes[0].note).toBe('e1');
  });

  it('keeps the selection when a later entry goes', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(1);
    draft.deleteEntry(4);
    expect(draft.selectedIndex()).toBe(1);
    expect(draft.selectedEntry()?.notes[0].note).toBe('e');
  });

  it('selects the entry that took the place of the deleted selected one', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(2);
    draft.deleteEntry(2);
    expect(draft.selectedIndex()).toBe(2);
    expect(draft.selectedEntry()?.notes[0].note).toBe('d1');
  });

  it('selects the new last entry when the selected last one goes', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(5);
    draft.deleteEntry(5);
    expect(draft.selectedIndex()).toBe(4);
    expect(draft.selectedEntry()?.notes[0].note).toBe('e1');
  });

  it('moves the phrase ends with their entries', () => {
    const draft = new SongDraft({ ...copy(fixtureTwo), phrases: [2, 5] });
    draft.deleteEntry(0);
    expect(draft.song().phrases).toEqual([1, 4]);
  });

  it.each([-1, 6, 1.5, Number.NaN])('ignores the invalid index %s', (index) => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(3);
    const before = draft.song();
    draft.deleteEntry(index);
    expect(draft.song()).toBe(before);
    expect(draft.selectedIndex()).toBe(3);
  });

  it('never deletes the only entry', () => {
    const one = { ...copy(fixtureTwo), entries: [copy(fixtureTwo).entries[0]] };
    const draft = new SongDraft(one);
    draft.select(0);
    const before = draft.song();
    draft.deleteEntry(0);
    expect(draft.song()).toBe(before);
    expect(draft.entryCount()).toBe(1);
    expect(draft.selectedIndex()).toBe(0);
    expect(draft.dirty()).toBe(false);
  });
});

describe('SongDraft: selectNextOrAppend', () => {
  it('steps to the next entry without adding one', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(2);
    draft.selectNextOrAppend();
    expect(draft.selectedIndex()).toBe(3);
    expect(draft.entryCount()).toBe(6);
    expect(draft.dirty()).toBe(false);
  });

  it('appends a quarter rest after the last entry and selects it', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(5);
    draft.selectNextOrAppend();
    expect(draft.entryCount()).toBe(7);
    expect(draft.selectedIndex()).toBe(6);
    expect(draft.selectedEntry()).toEqual(QUARTER_REST);
    expect(draft.dirty()).toBe(true);
    draft.selectNextOrAppend();
    expect(draft.entryCount()).toBe(8);
    expect(draft.selectedIndex()).toBe(7);
  });

  it('does nothing with nothing selected', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.selectNextOrAppend();
    expect(draft.selectedIndex()).toBeNull();
    expect(draft.entryCount()).toBe(6);
  });

  it('leaves selectNext stopping at the last entry (the arrow key)', () => {
    const draft = new SongDraft(copy(fixtureTwo));
    draft.select(5);
    draft.selectNext();
    expect(draft.selectedIndex()).toBe(5);
    expect(draft.entryCount()).toBe(6);
  });
});
