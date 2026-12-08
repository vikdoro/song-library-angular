// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the flags of the selected entry.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
// Milestone 2, feature 11 "Apply, clear and shift lyrics": the Shift lyrics row.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
// Milestone 2, feature 12 "Phrase editor": "Phrase break before".
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/translations';
import type { Entry, Song } from '../../music/types';
import type { PrintSize } from '../../print/page-sizes';
import {
  EntryFlag,
  hasForcedRowStart,
  replaceEntry,
  setSectionLabel,
  toggleFlag,
  toggleForcedRowStart,
  toggleSectionStart,
} from '../entry-edits';
import { SongDraft } from '../song-draft';
import { shiftLyricsBackward, shiftLyricsForward } from '../song-lyrics';
import { canTogglePhraseBreak, phraseStarts, togglePhraseBreak } from '../song-phrases';

interface FlagBox {
  readonly id: string;
  readonly label: TranslationKey;
  checked(entry: Entry): boolean;
  toggle(entry: Entry): Entry;
}

function flagBox(flag: EntryFlag, label: TranslationKey): FlagBox {
  return {
    id: flag,
    label,
    checked: (entry) => !!entry[flag],
    toggle: (entry) => toggleFlag(entry, flag),
  };
}

function rowStartBox(id: string, size: PrintSize, label: TranslationKey): FlagBox {
  return {
    id,
    label,
    checked: (entry) => hasForcedRowStart(entry, size),
    toggle: (entry) => toggleForcedRowStart(entry, size),
  };
}

/** The old editor's flag checkboxes, in order. */
const FLAG_BOXES: readonly FlagBox[] = [
  flagBox('endsBar', 'editor.ends-bar'),
  rowStartBox('rowStartA5', 'a5', 'editor.row-start-a5'),
  rowStartBox('rowStartA4', 'a4', 'editor.row-start-a4'),
  flagBox('startsRepeat', 'editor.starts-repeat'),
  flagBox('endsRepeat', 'editor.ends-repeat'),
  flagBox('hidden', 'editor.hidden'),
];

/** Edits the flags and the section start of the selected entry, and shifts lyrics from it. */
@Component({
  selector: 'app-entry-flags',
  templateUrl: './entry-flags.html',
  styleUrl: './entry-flags.scss',
})
export class EntryFlags {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
  protected readonly flags = FLAG_BOXES;
  protected readonly toggleSectionStart = toggleSectionStart;
  protected readonly shiftLyricsBackward = shiftLyricsBackward;
  protected readonly shiftLyricsForward = shiftLyricsForward;
  protected readonly togglePhraseBreak = togglePhraseBreak;
  protected readonly entry = computed(() => this.draft().selectedEntry());
  /** A phrase starts at the selected entry. */
  protected readonly phraseBreak = computed(() => {
    const index = this.draft().selectedIndex();
    return index !== null && phraseStarts(this.draft().song().phrases).has(index);
  });
  protected readonly canTogglePhraseBreak = computed(() => {
    const index = this.draft().selectedIndex();
    return index !== null && canTogglePhraseBreak(this.draft().song(), index);
  });

  protected checked(flag: FlagBox): boolean {
    const entry = this.entry();
    return !!entry && flag.checked(entry);
  }

  protected toggle(edit: (entry: Entry) => Entry): void {
    const index = this.draft().selectedIndex();
    if (index !== null) this.draft().update((song) => replaceEntry(song, index, edit));
  }

  /** A song-wide edit that starts at the selected entry. */
  protected shift(edit: (song: Song, index: number) => Song): void {
    const index = this.draft().selectedIndex();
    if (index !== null) this.draft().update((song) => edit(song, index));
  }

  protected setLabel(event: Event): void {
    const label = (event.target as HTMLInputElement).value;
    this.toggle((entry) => setSectionLabel(entry, label));
  }
}
