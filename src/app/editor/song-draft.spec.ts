// Milestone 2, feature 3 "Edit mode and entry selection": the draft model.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import type { Song } from '../music/types';
import { SCORE_FIXTURES } from '../score/score-page/score-page.fixtures';
import { SongDraft } from './song-draft';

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
