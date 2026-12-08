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
