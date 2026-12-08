// Milestone 2, feature 3 "Edit mode and entry selection": the bottom panel of the selected entry.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import { Component, inject, input } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { NoteEditor } from '../note-editor/note-editor';
import { SongDraft } from '../song-draft';

/** The editor panel: which entry is selected, with prev, next and Close, and its note editor. */
@Component({
  selector: 'app-editor-panel',
  imports: [NoteEditor],
  templateUrl: './editor-panel.html',
  styleUrl: './editor-panel.scss',
})
export class EditorPanel {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
}
