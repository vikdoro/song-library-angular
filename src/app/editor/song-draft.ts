// Milestone 2, feature 3 "Edit mode and entry selection": the editor's draft copy of a song.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
// Milestone 2, feature 5 "Save and reset" added the saved version and `dirty`.
// Spec: docs/milestones/02-editor/05-save-and-reset.md
// Milestone 2, feature 7 "Insert and delete entries" added insertEntry, deleteEntry and
// selectNextOrAppend. Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
import { computed, Signal, signal } from '@angular/core';
import type { Entry, Song } from '../music/types';
import { deleteEntry, insertEntry } from './entry-list';

/** A draft copy of a song being edited, with the selected entry. */
export class SongDraft {
  readonly original: Song;
  readonly song: Signal<Song>;
  readonly entryCount: Signal<number>;
  readonly selectedIndex: Signal<number | null>;
  readonly selectedEntry: Signal<Entry | undefined>;
  /** The last saved version: at first `original`. */
  readonly saved: Signal<Song>;
  /** The draft differs from the last saved version. */
  readonly dirty: Signal<boolean>;

  private readonly draftSong;
  private readonly savedSong;
  private readonly selection = signal<number | null>(null);

  constructor(original: Song) {
    this.original = original;
    this.draftSong = signal(structuredClone(original));
    this.song = this.draftSong.asReadonly();
    this.savedSong = signal(original);
    this.saved = this.savedSong.asReadonly();
    this.dirty = computed(() => !sameSong(this.song(), this.saved()));
    this.entryCount = computed(() => this.song().entries.length);
    this.selectedIndex = this.selection.asReadonly();
    this.selectedEntry = computed(() => {
      const index = this.selection();
      return index === null ? undefined : this.song().entries[index];
    });
  }

  /** Selects `index`; anything that is not an entry index changes nothing. */
  select(index: number): void {
    if (Number.isInteger(index) && index >= 0 && index < this.entryCount()) {
      this.selection.set(index);
    }
  }

  selectPrevious(): void {
    this.step(-1);
  }

  selectNext(): void {
    this.step(1);
  }

  clearSelection(): void {
    this.selection.set(null);
  }

  /** The panel's "next": the next entry, or a new quarter rest appended after the last one. */
  selectNextOrAppend(): void {
    const index = this.selection();
    if (index === null) return;
    if (index === this.entryCount() - 1) this.insertEntry(this.entryCount());
    else this.selectNext();
  }

  /** Inserts a quarter rest before `index` (`entryCount` appends) and selects it. */
  insertEntry(index: number): void {
    const song = this.song();
    const next = insertEntry(song, index);
    if (next === song) return;
    this.draftSong.set(next);
    this.selection.set(index);
  }

  /** Deletes the entry at `index`, keeping the selection on a valid entry. */
  deleteEntry(index: number): void {
    const song = this.song();
    const next = deleteEntry(song, index);
    if (next === song) return;
    const selected = this.selection();
    this.update(() => next); // moves the selection off a deleted last entry
    // An earlier entry gone: follow the selected one down.
    if (selected !== null && index < selected) this.selection.set(selected - 1);
  }

  /** Records `song`, the snapshot that was saved, as the saved version. */
  markSaved(song: Song): void {
    this.savedSong.set(song);
  }

  /** Replaces the draft with `change(song)`, which must return a new object. */
  update(change: (song: Song) => Song): void {
    this.draftSong.set(change(this.song()));
    const index = this.selection();
    if (index !== null && index >= this.entryCount()) {
      this.selection.set(this.entryCount() > 0 ? this.entryCount() - 1 : null);
    }
  }

  // select() ignores a step past either end.
  private step(by: number): void {
    const index = this.selection();
    if (index !== null) this.select(index + by);
  }
}

/**
 * Deep equality of JSON-like values. Key order does not matter, and a property set to `undefined`
 * counts as missing.
 */
export function sameSong(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, i) => sameSong(item, b[i]));
  }
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = definedKeys(left);
  return (
    keys.length === definedKeys(right).length &&
    keys.every((key) => sameSong(left[key], right[key]))
  );
}

function definedKeys(value: Record<string, unknown>): string[] {
  return Object.keys(value).filter((key) => value[key] !== undefined);
}
