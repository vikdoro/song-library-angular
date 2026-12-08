// Milestone 2, feature 3 "Edit mode and entry selection": the bottom panel of the selected entry.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
// Milestone 2, feature 7 "Insert and delete entries": "Delete entry", and "next" appends.
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the flags, a capped height.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
import { Component, inject, input } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { EntryFlags } from '../entry-flags/entry-flags';
import { NoteEditor } from '../note-editor/note-editor';
import { SongDraft } from '../song-draft';

/** The editor panel: the selected entry's position, prev, next and Close, notes, flags, Delete. */
@Component({
  selector: 'app-editor-panel',
  imports: [EntryFlags, NoteEditor],
  templateUrl: './editor-panel.html',
  styleUrl: './editor-panel.scss',
})
export class EditorPanel {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);

  /** Deletes the selected entry and closes the panel. The only entry stays, panel and all. */
  protected deleteSelected(): void {
    const draft = this.draft();
    const index = draft.selectedIndex();
    if (index === null || draft.entryCount() === 1) return;
    draft.deleteEntry(index);
    draft.clearSelection();
  }
}
