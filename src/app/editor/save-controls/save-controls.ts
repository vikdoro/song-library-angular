// Milestone 2, feature 5 "Save and reset": Save, its status, "Reset to original" and the
// validator's messages, in the editor header.
// Spec: docs/milestones/02-editor/05-save-and-reset.md
import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { SongStore } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { SongValidation, validateSong } from '../../music/validate-song';
import { SongDraft } from '../song-draft';

/** How the last Save or Reset ended, and the draft song it was about. */
interface Outcome {
  kind: 'saved' | 'save-failed' | 'reset-failed';
  song: Song;
}

/** The controls that store the draft as a local edit, or remove that edit. */
@Component({
  selector: 'app-save-controls',
  templateUrl: './save-controls.html',
  styleUrl: './save-controls.scss',
})
export class SaveControls {
  readonly draft = input.required<SongDraft>();
  /** The stored song has a local edit. */
  readonly edited = input(false);
  /** The song that was saved. */
  readonly saved = output<Song>();
  /** The local edit was removed. */
  readonly restored = output<void>();

  protected readonly i18n = inject(I18n);
  private readonly store = inject(SongStore);

  protected readonly busy = signal<'saving' | 'resetting' | null>(null);
  protected readonly messages = signal<SongValidation | null>(null);
  private readonly outcome = signal<Outcome | null>(null);

  /** An outcome is shown until the draft changes: every change sets a new song object. */
  protected readonly status = computed(() => {
    if (this.busy()) return null;
    const draft = this.draft();
    const outcome = this.outcome();
    if (outcome && outcome.song === draft.song()) return outcome.kind;
    return draft.dirty() ? 'unsaved' : null;
  });

  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  /** Errors block the save; warnings are listed but do not. */
  protected async save(): Promise<void> {
    const draft = this.draft();
    const song = draft.song();
    const found = validateSong(song);
    this.outcome.set(null);
    this.messages.set(found.errors.length || found.warnings.length ? found : null);
    if (found.errors.length) return;

    this.busy.set('saving');
    try {
      await this.store.save(song);
      draft.markSaved(song);
      this.outcome.set({ kind: 'saved', song });
      if (!this.destroyed) this.saved.emit(song);
    } catch {
      this.outcome.set({ kind: 'save-failed', song });
    } finally {
      this.busy.set(null);
    }
  }

  protected async reset(): Promise<void> {
    if (!window.confirm(this.i18n.t('editor.reset-confirm'))) return;
    const draft = this.draft();
    const song = draft.song();
    this.outcome.set(null);
    this.messages.set(null);

    this.busy.set('resetting');
    try {
      await this.store.reset(draft.original.key);
      if (!this.destroyed) this.restored.emit();
    } catch {
      this.outcome.set({ kind: 'reset-failed', song });
    } finally {
      this.busy.set(null);
    }
  }
}
