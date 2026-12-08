// Milestone 2, feature 10 "Inline lyrics": the syllable field under the selected entry.
// Spec: docs/milestones/02-editor/10-inline-lyrics.md
import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { finalizeSyllable } from '../../lyrics/finalize-syllable';
import { replaceEntry } from '../entry-edits';
import { entrySyllable, setEntrySyllable } from '../entry-lyrics';
import { SongDraft } from '../song-draft';

/** A second space sooner than this after the first types ' -'. */
export const DOUBLE_SPACE_MS = 400;

/** Edits the syllable of one entry; the draft always holds the finalized form of the text. */
@Component({
  selector: 'app-inline-lyrics',
  templateUrl: './inline-lyrics.html',
  styleUrl: './inline-lyrics.scss',
})
export class InlineLyrics {
  readonly draft = input.required<SongDraft>();
  /** The entry it edits. */
  readonly index = input.required<number>();
  /** Shift+arrow moved the selection. */
  readonly moved = output<void>();

  protected readonly i18n = inject(I18n);

  private readonly stored = computed(() => {
    const entry = this.draft().song().entries[this.index()];
    return entry ? entrySyllable(entry) : '';
  });

  /** What the field holds: the typed text for as long as it finalizes to the stored syllable. */
  protected readonly text = linkedSignal<string, string>({
    source: this.stored,
    computation: (stored, previous) =>
      previous && (finalizeSyllable(previous.value) ?? '') === stored ? previous.value : stored,
  });

  private lastSpaceTime = 0;

  protected onInput(event: Event): void {
    this.write((event.target as HTMLInputElement).value);
  }

  protected onBlur(): void {
    this.text.set(this.stored());
  }

  protected onKeydown(event: KeyboardEvent): void {
    const field = event.target as HTMLInputElement;

    if (event.key === ' ') {
      const now = Date.now();
      if (now - this.lastSpaceTime < DOUBLE_SPACE_MS) {
        event.preventDefault();
        this.lastSpaceTime = 0;
        const value = field.value.endsWith(' ') ? field.value.slice(0, -1) : field.value;
        field.value = `${value} -`;
        this.write(field.value);
      } else {
        this.lastSpaceTime = now;
      }
      return;
    }
    this.lastSpaceTime = 0;

    if (event.key === 'Enter') {
      field.blur();
      return;
    }

    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (!event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();
    const draft = this.draft();
    const from = draft.selectedIndex();
    if (event.key === 'ArrowLeft') draft.selectPrevious();
    else draft.selectNext();
    if (draft.selectedIndex() !== from) this.moved.emit();
  }

  private write(text: string): void {
    this.text.set(text);
    const syllable = finalizeSyllable(text) ?? '';
    if (syllable === this.stored()) return;
    this.draft().update((song) =>
      replaceEntry(song, this.index(), (entry) => setEntrySyllable(entry, syllable)),
    );
  }
}
