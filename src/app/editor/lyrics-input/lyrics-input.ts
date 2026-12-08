// Milestone 2, feature 11 "Apply, clear and shift lyrics": the Lyrics block of the editor header.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
// Milestone 2, feature 12 "Phrase editor": the phrase box first, and phrase detection on Apply.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import { Component, inject, input, model } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import type { LyricsLang } from '../../lyrics/syllabify';
import { PhraseEditor } from '../phrase-editor/phrase-editor';
import { SongDraft } from '../song-draft';
import { clearLyrics } from '../song-lyrics';
import { applyLyricsAndPhrases } from '../song-phrases';

/** The phrase box, then the textarea for raw lyrics with Apply and Clear. */
@Component({
  selector: 'app-lyrics-input',
  imports: [PhraseEditor],
  templateUrl: './lyrics-input.html',
  styleUrl: './lyrics-input.scss',
})
export class LyricsInput {
  readonly draft = input.required<SongDraft>();
  /** How Apply splits. */
  readonly lang = input.required<LyricsLang>();
  /** Kept by the page, so it survives closing the block. */
  readonly text = model('');

  protected readonly i18n = inject(I18n);

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLTextAreaElement).value);
  }

  protected apply(): void {
    if (!this.text().trim()) return;
    this.draft().update((song) => applyLyricsAndPhrases(song, this.text(), this.lang()));
  }

  protected clear(): void {
    this.draft().update(clearLyrics);
  }
}
