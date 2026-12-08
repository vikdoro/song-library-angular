// Milestone 2, feature 3 "Edit mode and entry selection": the editor's draft copy of a song.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import { computed, Signal, signal } from '@angular/core';
import type { Entry, Song } from '../music/types';

/** A draft copy of a song being edited, with the selected entry. */
export class SongDraft {
  readonly original: Song;
  readonly song: Signal<Song>;
  readonly entryCount: Signal<number>;
  readonly selectedIndex: Signal<number | null>;
  readonly selectedEntry: Signal<Entry | undefined>;

  private readonly draftSong;
  private readonly selection = signal<number | null>(null);

  constructor(original: Song) {
    this.original = original;
    this.draftSong = signal(structuredClone(original));
    this.song = this.draftSong.asReadonly();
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
