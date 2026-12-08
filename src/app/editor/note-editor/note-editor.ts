// Milestone 2, feature 4 "Note and timing editing": the tine keyboard and the time buttons.
// Spec: docs/milestones/02-editor/04-note-and-timing-editing.md
import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import type { Entry, NoteName, NoteTime } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { displayNote } from '../../score/kalimba-entry/entry-view';
import {
  entryTime,
  hasNote,
  replaceEntry,
  setEntryTime,
  TIME_OPTIONS,
  tineColor,
  toggleNote,
} from '../entry-edits';
import { SongDraft } from '../song-draft';

/** Edits the notes and the duration of the selected entry. */
@Component({
  selector: 'app-note-editor',
  templateUrl: './note-editor.html',
  styleUrl: './note-editor.scss',
})
export class NoteEditor {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
  protected readonly tines = TINE_NOTES as NoteName[];
  protected readonly times = TIME_OPTIONS;
  protected readonly displayNote = displayNote;
  protected readonly tineColor = tineColor;

  private readonly entry = computed(() => this.draft().selectedEntry());
  protected readonly currentTime = computed(() => {
    const entry = this.entry();
    return entry && entryTime(entry);
  });

  protected active(note: NoteName): boolean {
    const entry = this.entry();
    return !!entry && hasNote(entry, note);
  }

  protected toggle(note: NoteName): void {
    this.change((entry) => toggleNote(entry, note));
  }

  protected setTime(time: NoteTime): void {
    this.change((entry) => setEntryTime(entry, time));
  }

  private change(edit: (entry: Entry) => Entry): void {
    const index = this.draft().selectedIndex();
    if (index !== null) this.draft().update((song) => replaceEntry(song, index, edit));
  }
}
